import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { FaRegEye, FaRegEyeSlash, FaGithub } from "react-icons/fa";
import axios from 'axios';
import { 
  Zap, 
  CheckCircle2, 
  XCircle, 
  Loader2 
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import './signup.css';
import { useForm, SubmitHandler } from "react-hook-form";

export function Signup() {
  const navigate = useNavigate();
  type Inputs = {
    username: string;
    name: string;
    password: string;
    email: string;
  };

  const [showPassword, setShowPassword] = useState(false);
  const [isUnique, setIsUnique] = useState(false);
  const [username, setUsername] = useState("");
  const [validUsername, setValidUsername] = useState(false);
  const [isValid, setIsValid] = useState("Not a Valid username");

  const handleValid = (username: string) => {
    if (username.length < 3) {
      setIsValid("Username must be at least 3 characters.");
      setValidUsername(false);
    } else if (username.length > 20) {
      setIsValid("Username must be at most 20 characters.");
      setValidUsername(false);
    } else if (username.toLowerCase() === "admin" || username.toLowerCase() === "root") {
      setIsValid("Username cannot be 'admin' or 'root'.");
      setValidUsername(false);
    } else if (!/^[a-z0-9_-]+$/.test(username)) {
      setIsValid("Username can only contain lowercase letters, numbers, underscores, and hyphens.");
      setValidUsername(false);
    } else if (/^\d+$/.test(username)) {
      setIsValid("Username cannot consist entirely of numbers.");
      setValidUsername(false);
    } else {
      setIsValid("");
      setValidUsername(true);
    }
  };

  const [usernameCheckTimeout, setUsernameCheckTimeout] = useState<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (usernameCheckTimeout) clearTimeout(usernameCheckTimeout);

    if (validUsername) {
      const timeout = setTimeout(async () => {
        try {
          const res = await axios.get(`/api/auth/username-check?username=${username}`);
          if (res.data) {
            setIsUnique(true);
            setIsValid("Username is available!");
          } else {
            setIsUnique(false);
            setIsValid("Username is already taken.");
          }
        } catch {
          setIsUnique(false);
        }
      }, 350);
      setUsernameCheckTimeout(timeout);
    } else {
      setIsUnique(false);
    }
  }, [username, validUsername]);

  const signup_user = async (user: Inputs) => {
    const sendreqConfig = {
      method: "POST",
      url: '/api/auth/signup',
      data: user
    };
    try {
      await axios(sendreqConfig);
      navigate("/home");
    } catch (err: any) {
      console.error("Signup error:", err?.response?.data);
    }
  };

  const {
    register,
    handleSubmit,
    formState: { isValid: isFormValid }
  } = useForm<Inputs>();
  const onSubmit: SubmitHandler<Inputs> = (data) => { signup_user(data); };

  const getUsernameStatusIcon = () => {
    if (username.length === 0) return null;
    if (!validUsername) return <XCircle className="h-4 w-4 text-[#F87171]" />;
    if (isUnique) return <CheckCircle2 className="h-4 w-4 text-[#34D399]" />;
    return <Loader2 className="h-4 w-4 text-[#70798B] animate-spin" />;
  };

  return (
    <div className="flex min-h-screen bg-[#090B10]">
      {/* Left branding panel */}
      <div className="hidden lg:flex lg:w-[46%] bg-[#0D0F15] border-r border-[#202530] p-10 xl:p-14 flex-col justify-between relative overflow-hidden">
        <div className="absolute top-0 left-0 w-96 h-96 bg-[#8B7CFF]/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-10 right-0 w-80 h-80 bg-[#24203C]/40 rounded-full blur-[80px] pointer-events-none" />

        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#24203C] border border-[#8B7CFF]/40 text-[#8B7CFF]">
              <Zap className="h-5 w-5" />
            </div>
            <span className="text-2xl font-bold tracking-tight text-[#F4F5F8]">
              NoExcuse
            </span>
          </div>
          <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-[#8B7CFF]">
            Goal Execution System
          </p>
        </div>

        <div className="relative z-10 space-y-6 my-auto max-w-md">
          <div className="space-y-2">
            <h2 className="text-3xl font-semibold text-[#F4F5F8] tracking-tight leading-snug">
              Turn ambitious goals into daily progress.
            </h2>
            <p className="text-sm text-[#969DAD] leading-relaxed">
              Define your target state, generate a structured roadmap, and execute daily tasks with precision.
            </p>
          </div>

          <div className="space-y-2.5 pt-2">
            {[
              "Calibrated curriculum generation",
              "Execution-first daily task queue",
              "Streak momentum and velocity tracking",
              "Adaptive weekly plan recalibration"
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3 text-xs text-[#969DAD]">
                <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#24203C] border border-[#8B7CFF]/30 text-[#8B7CFF] font-bold text-[10px]">
                  {i + 1}
                </div>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 text-xs text-[#70798B]">
          Built for high-velocity engineers and self-directed learners.
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 bg-[#090B10] relative overflow-y-auto">
        <div className="w-full max-w-md relative z-10 my-8">
          {/* Mobile logo */}
          <div className="flex items-center gap-2.5 mb-8 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#24203C] text-[#8B7CFF] border border-[#8B7CFF]/40">
              <Zap className="h-4 w-4" />
            </div>
            <span className="font-bold text-lg text-[#F4F5F8]">NoExcuse</span>
          </div>

          <Card className="border border-[#282E3B] bg-[#151821] shadow-xl">
            <CardHeader className="space-y-1.5 pb-6">
              <CardTitle className="text-2xl font-semibold text-[#F4F5F8]">Create your account</CardTitle>
              <CardDescription className="text-xs text-[#969DAD]">
                Enter your credentials to initialize your personal workspace
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)}>
                <div className="grid gap-4">
                  <div className="grid gap-1.5">
                    <Label htmlFor="username" className="text-xs font-medium text-[#969DAD]">Username</Label>
                    <div className="relative">
                      <Input
                        id="username"
                        type="text"
                        placeholder="your_username"
                        className={`h-10 pr-10 bg-[#0D0F15] border-[#282E3B] text-[#F4F5F8] text-sm focus:border-[#8B7CFF] ${!validUsername && username.length > 0 ? "border-[#F87171]" : ""} ${isUnique && validUsername ? "border-[#34D399]" : ""}`}
                        {...register("username")}
                        onChange={(e) => {
                          setUsername(e.target.value);
                          handleValid(e.target.value);
                        }}
                        required
                      />
                      <div className="absolute right-3 top-1/2 -translate-y-1/2">
                        {getUsernameStatusIcon()}
                      </div>
                    </div>
                    {isValid && username.length > 0 && (
                      <p className={`text-[11px] font-medium ${validUsername && isUnique ? "text-[#34D399]" : !validUsername ? "text-[#F87171]" : "text-[#70798B]"}`}>
                        {isValid}
                      </p>
                    )}
                  </div>

                  <div className="grid gap-1.5">
                    <Label htmlFor="name" className="text-xs font-medium text-[#969DAD]">Full Name</Label>
                    <Input
                      id="name"
                      placeholder="John Doe"
                      className="h-10 bg-[#0D0F15] border-[#282E3B] text-[#F4F5F8] text-sm focus:border-[#8B7CFF]"
                      required
                      {...register("name")}
                    />
                  </div>

                  <div className="grid gap-1.5">
                    <Label htmlFor="email" className="text-xs font-medium text-[#969DAD]">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="you@example.com"
                      className="h-10 bg-[#0D0F15] border-[#282E3B] text-[#F4F5F8] text-sm focus:border-[#8B7CFF]"
                      required
                      {...register("email")}
                    />
                  </div>

                  <div className="grid gap-1.5">
                    <Label htmlFor="password" className="text-xs font-medium text-[#969DAD]">Password</Label>
                    <div className="relative">
                      <Input
                        id="password"
                        className="h-10 pr-10 bg-[#0D0F15] border-[#282E3B] text-[#F4F5F8] text-sm focus:border-[#8B7CFF]"
                        type={showPassword ? "text" : "password"}
                        {...register("password")}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#70798B] hover:text-[#F4F5F8] transition-colors p-1"
                      >
                        {showPassword ? <FaRegEye className="h-4 w-4" /> : <FaRegEyeSlash className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    className="w-full h-10 font-semibold bg-[#8B7CFF] hover:bg-[#9B8EFF] text-[#090B10] text-sm rounded-lg transition-all mt-2"
                    disabled={!isFormValid || !isUnique}
                  >
                    Create account
                  </Button>

                  <div className="relative my-2">
                    <div className="absolute inset-0 flex items-center">
                      <span className="w-full border-t border-[#282E3B]" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-[#151821] px-2 text-[#70798B]">or continue with</span>
                    </div>
                  </div>

                  <Button 
                    type="button"
                    variant="outline" 
                    className="w-full h-10 font-medium border-[#282E3B] bg-[#0D0F15] text-[#F4F5F8] hover:bg-[#1B1F2A] transition-colors text-xs"
                  >
                    <FaGithub className="h-3.5 w-3.5 mr-2" />
                    GitHub
                  </Button>
                </div>

                <p className="mt-6 text-center text-xs text-[#969DAD]">
                  Already have an account?{" "}
                  <Link to="/login" className="text-[#8B7CFF] hover:underline font-semibold">
                    Sign in
                  </Link>
                </p>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default Signup;
