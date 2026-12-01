import Logo from "@/../../resources/images/applogo.png";

export default function ApplicationLogo({ className = "h-10 w-auto", showBack = false }) {
    return (
        <div className="flex items-center gap-2 overflow-hidden">
            {showBack && (
                <div className="flex items-center gap-1.5 bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white px-2.5 py-1.5 rounded-full transition-all text-xs font-bold shrink-0 shadow-xs border border-primary/20">
                    <i className="fa-solid fa-arrow-left text-xs transition-transform group-hover:-translate-x-0.5" />
                    <span className="text-[11px] font-extrabold tracking-wide uppercase">Back</span>
                </div>
            )}
            <img src={Logo} alt="Batam Teknik Logo" className={`object-contain ${className}`} />
        </div>
    );
}
