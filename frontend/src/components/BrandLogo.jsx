
import { FolderKanban, Sparkles } from "lucide-react";

function BrandLogo({ size = "normal", showText = true }) {
  return (
    <div className={`brand-logo ${size}`}>
      <div className="brand-icon">
        <FolderKanban size={25} strokeWidth={2.2} />
        <Sparkles className="brand-sparkle" size={12} />
      </div>

      {showText && (
        <span className="brand-name">
          ProjectMatch<span> AI</span>
        </span>
      )}
    </div>
  );
}

export default BrandLogo;
