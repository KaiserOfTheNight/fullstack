import { useContext, useState } from "react";
import { axiosInstance } from "../../lib/axios";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import toast from "react-hot-toast";
import { EyeIcon, EyeOffIcon } from "lucide-react";

export default function Login() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const { setUser } = useContext(AuthContext);
  const redirect = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    await axiosInstance
      .post("/auth/login", formData)
      .then((res) => {
        console.log("data is klazndiazodnazod", res.data);
        setUser(res.data);

        redirect("/");
        toast.success("Connexion réussie");
      })
      .catch(() => {
        toast.error("Email ou mot de passe incorrect");
      });
  };

  return (
    <div className="min-h-screen flex justify-center items-center p-4">
      <div className="w-full max-w-md bg-green-50 rounded-xl shadow-md p-8 border-2 border-green-200">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-green-800 mb-2">
            Content de vous revoir
          </h2>
          <p className="text-green-600">Connectez-vous à votre compte</p>
        </div>

        <form className="space-y-6" onSubmit={handleSubmit}>
          <div>
            <label className="block text-sm font-medium text-green-700 mb-2">
              Adresse Email
            </label>
            <input
              type="email"
              name="email"
              className="w-full p-3 border border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="votre@email.com"
              onChange={handleChange}
              required
            />
          </div>

          <div className="relative">
            <label className="block text-sm font-medium text-green-700 mb-2">
              Mot de passe
            </label>
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              className="w-full p-3 border border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent pr-10"
              placeholder="••••••••"
              onChange={handleChange}
              required
            />
            <button
              type="button"
              className="absolute right-3 top-10 text-green-500 hover:text-green-700"
              onClick={togglePasswordVisibility}
            >
              {showPassword ? <EyeOffIcon size={20} /> : <EyeIcon size={20} />}
            </button>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg font-medium transition-colors"
          >
            Se connecter
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-green-600">
          Vous n'avez pas de compte ?{" "}
          <Link 
            to="/register" 
            className="text-green-600 hover:text-green-800 font-medium hover:underline transition-colors"
          >
            S'inscrire
          </Link>
        </div>
      </div>
    </div>
  );
}