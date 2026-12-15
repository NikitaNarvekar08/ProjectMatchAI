
import re
from datetime import datetime, timezone

from bson import ObjectId
from bson.errors import InvalidId
from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, Field
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from app.services.auth_service import get_current_user


router = APIRouter()


# Skills that the analyzer can recognize
SKILL_DATABASE = [
    "python", "java", "javascript", "typescript", "c++", "c",
    "react", "angular", "vue", "node.js", "express",
    "fastapi", "django", "flask", "spring boot",
    "html", "css", "bootstrap", "tailwind",
    "mongodb", "mysql", "postgresql", "sqlite",
    "sql", "firebase", "redis",
    "machine learning", "deep learning", "artificial intelligence",
    "scikit-learn", "tensorflow", "pytorch",
    "pandas", "numpy", "matplotlib", "seaborn",
    "data analysis", "data visualization",
    "natural language processing", "nlp",
    "rest api", "api development",
    "git", "github", "docker", "kubernetes",
    "aws", "azure", "google cloud",
    "power bi", "tableau", "excel",
    "data structures", "algorithms",
    "oop", "object oriented programming",
    "mern", "full stack development",
    "communication", "problem solving"
]


class JobAnalysisRequest(BaseModel):
    job_description: str = Field(
        min_length=30,
        max_length=10000
    )


def extract_skills(text):
    """
    Find unique recognized skills inside a text.
    Duplicate skills are automatically ignored.
    """

    text = text.lower()

    found_skills = []

    for skill in SKILL_DATABASE:
        pattern = r"(?<!\w)" + re.escape(skill) + r"(?!\w)"

        if re.search(pattern, text) and skill not in found_skills:
            found_skills.append(skill)

    return found_skills


def calculate_similarity(job_description, project_text):
    """
    Calculate TF-IDF cosine similarity between
    the job description and project information.
    """

    documents = [
        job_description,
        project_text
    ]

    try:
        vectorizer = TfidfVectorizer(
            stop_words="english",
            ngram_range=(1, 2)
        )

        vectors = vectorizer.fit_transform(documents)

        similarity = cosine_similarity(
            vectors[0:1],
            vectors[1:2]
        )[0][0]

        return float(similarity)

    except ValueError:
        return 0.0


# --------------------------------------------------
# POST: Analyze job description and save results
# --------------------------------------------------

@router.post("/analyze")
async def analyze_job(
    data: JobAnalysisRequest,
    request: Request,
    current_user: str = Depends(get_current_user)
):

    database = request.app.state.database

    job_description = data.job_description.strip()

    if len(job_description) < 30:
        raise HTTPException(
            status_code=400,
            detail="Please enter a longer job description."
        )

    # Fetch only the logged-in user's projects
    projects = await database.projects.find(
        {"owner_email": current_user}
    ).to_list(length=1000)

    if not projects:
        raise HTTPException(
            status_code=400,
            detail="Please add at least one project before analyzing a job."
        )

    # Extract skills from job description
    job_skills = extract_skills(job_description)

    results = []

    portfolio_skills = set()

    for project in projects:

        project_text = " ".join([
            project.get("name", ""),
            project.get("description", ""),
            project.get("category", ""),
            " ".join(project.get("technologies", []))
        ])

        # Extract project skills
        project_skills = extract_skills(project_text)

        portfolio_skills.update(project_skills)

        # Calculate text similarity
        text_score = calculate_similarity(
            job_description,
            project_text
        )

        # Calculate skill coverage
        matched_skills = [
            skill
            for skill in job_skills
            if skill in project_skills
        ]

        if job_skills:
            skill_score = (
                len(matched_skills) / len(job_skills)
            )
        else:
            skill_score = 0.0

        # Combined score:
        # 65% text similarity + 35% skill coverage
        final_score = (
            (text_score * 0.65) +
            (skill_score * 0.35)
        ) * 100

        # Identify missing skills
        missing_skills = [
            skill
            for skill in job_skills
            if skill not in project_skills
        ]

        results.append({
            "project_id": str(project["_id"]),
            "project_name": project.get("name", ""),
            "category": project.get("category", ""),
            "match_score": round(final_score, 2),
            "text_similarity": round(text_score * 100, 2),
            "skill_match_percentage": round(skill_score * 100, 2),
            "matched_skills": matched_skills,
            "missing_skills": missing_skills
        })

    # Sort projects by highest matching score
    results.sort(
        key=lambda item: item["match_score"],
        reverse=True
    )

    # Find skills available across entire portfolio
    matched_portfolio_skills = [
        skill
        for skill in job_skills
        if skill in portfolio_skills
    ]

    missing_portfolio_skills = [
        skill
        for skill in job_skills
        if skill not in portfolio_skills
    ]

    # Calculate overall portfolio coverage
    if job_skills:
        portfolio_coverage = (
            len(matched_portfolio_skills) / len(job_skills)
        ) * 100
    else:
        portfolio_coverage = 0.0

    # Prepare analysis results
    analysis_result = {
        "message": "Job analysis completed successfully",
        "total_projects_analyzed": len(projects),
        "total_job_skills": len(job_skills),
        "portfolio_skill_match": round(portfolio_coverage, 2),
        "job_skills": job_skills,
        "matched_portfolio_skills": matched_portfolio_skills,
        "missing_portfolio_skills": missing_portfolio_skills,
        "project_results": results
    }

    # Save analysis in MongoDB
    analysis_document = {
        "owner_email": current_user,
        "job_description": job_description,
        **analysis_result,
        "created_at": datetime.now(timezone.utc)
    }

    insert_result = await database.job_analyses.insert_one(
        analysis_document
    )

    # Return saved analysis ID
    analysis_result["analysis_id"] = str(insert_result.inserted_id)
    analysis_result["analyzed_at"] = (
        analysis_document["created_at"].isoformat()
    )

    return analysis_result


# --------------------------------------------------
# GET: Retrieve all previous job analyses
# --------------------------------------------------

@router.get("/history")
async def get_job_analysis_history(
    request: Request,
    current_user: str = Depends(get_current_user)
):

    database = request.app.state.database

    cursor = database.job_analyses.find(
        {"owner_email": current_user}
    ).sort("created_at", -1)

    analyses = await cursor.to_list(length=100)

    history = []

    for analysis in analyses:
        history.append({
            "analysis_id": str(analysis["_id"]),
            "job_description": analysis["job_description"],
            "total_projects_analyzed": analysis["total_projects_analyzed"],
            "total_job_skills": analysis["total_job_skills"],
            "portfolio_skill_match": analysis["portfolio_skill_match"],
            "matched_portfolio_skills": analysis["matched_portfolio_skills"],
            "missing_portfolio_skills": analysis["missing_portfolio_skills"],
            "project_results": analysis.get("project_results", []),
            "analyzed_at": analysis["created_at"].isoformat()
        })

    return {
        "total_analyses": len(history),
        "analyses": history
    }


# --------------------------------------------------
# GET: Retrieve one complete analysis by ID
# --------------------------------------------------

@router.get("/history/{analysis_id}")
async def get_job_analysis_details(
    analysis_id: str,
    request: Request,
    current_user: str = Depends(get_current_user)
):

    database = request.app.state.database

    # Validate MongoDB ObjectId
    try:
        object_id = ObjectId(analysis_id)

    except (InvalidId, TypeError):
        raise HTTPException(
            status_code=400,
            detail="Invalid analysis ID."
        )

    # Find analysis belonging to logged-in user
    analysis = await database.job_analyses.find_one({
        "_id": object_id,
        "owner_email": current_user
    })

    if not analysis:
        raise HTTPException(
            status_code=404,
            detail="Analysis not found."
        )

    # Convert MongoDB values into JSON-compatible values
    analysis["analysis_id"] = str(analysis.pop("_id"))
    analysis["analyzed_at"] = analysis.pop("created_at").isoformat()

    # Do not expose internal owner email
    analysis.pop("owner_email", None)

    return analysis


# --------------------------------------------------
# DELETE: Delete one saved job analysis
# --------------------------------------------------

@router.delete("/history/{analysis_id}")
async def delete_job_analysis(
    analysis_id: str,
    request: Request,
    current_user: str = Depends(get_current_user)
):

    database = request.app.state.database

    # Validate MongoDB ObjectId
    try:
        object_id = ObjectId(analysis_id)

    except (InvalidId, TypeError):
        raise HTTPException(
            status_code=400,
            detail="Invalid analysis ID."
        )

    # Delete only the analysis belonging to the logged-in user
    result = await database.job_analyses.delete_one({
        "_id": object_id,
        "owner_email": current_user
    })

    # Check whether the analysis was found
    if result.deleted_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Analysis not found."
        )

    return {
        "message": "Job analysis deleted successfully.",
        "analysis_id": analysis_id
    }
