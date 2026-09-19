import { useNavigate } from "react-router-dom";
import { ShieldAlert } from "lucide-react";

const ForbiddenPage = () => {
  const navigate = useNavigate();
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6">
      <div className="w-16 h-16 rounded-full bg-amber-100 flex items-center justify-center mb-4">
        <ShieldAlert size={32} className="text-amber-600" />
      </div>
      <h1 className="text-2xl font-bold text-text-main mb-2">You have no permission</h1>
      <p className="text-sm text-text-muted mb-6 max-w-md">
        Your account role does not allow you to view this module. Please contact your administrator if you need access.
      </p>
      <button
        onClick={() => navigate("/dashboard")}
        className="px-6 py-2 bg-brand-primary text-white rounded-lg hover:bg-brand-primary/90 transition-colors font-medium"
      >
        Go to Dashboard
      </button>
    </div>
  );
};

export default ForbiddenPage;
