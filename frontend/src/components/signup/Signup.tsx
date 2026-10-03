import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { FaRegEye, FaRegEyeSlash, FaGithub } from "react-icons/fa";
import axios from 'axios';
import { useDispatch } from "react-redux";
import { changeUser } from '../../redux/slices/userSlice';
import { Zap, CheckCircle2, XCircle, Loader2 } from "lucide-react";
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
  const dispatch = useDispatch();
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
      setUsernameCheckTimeout(
        setTimeout(async () => {
          const sendreqConfig = {
            method: "POST",
            data: {
              username: username,
            },
            url: "/api/auth/username"
          };
          try {
            const result = await axios(sendreqConfig);
            console.log(result);
            setIsUnique(true);
            setIsValid(result.data.message);
          } catch (err) {
            console.log("Error checking username uniqueness:", err);
            const error = err.response.data;
            setIsUnique(false);
            setIsValid(error.message);
          }
        }, 3000)
      );
    }
  }, [username, validUsername]);

  interface Datas {
    name: string;
    username: string;
    password: string;
    email: string;
  }

  const signup_user = async (data: Datas) => {
    const user = {
      name: data.name,
      email: data.email,
      username: data.username,
      password: data.password
    };

    const sendreqConfig = {
      method: "POST",
      url: '/api/auth/signup',
      data: user
    };
    try {
      const result = await axios(sendreqConfig);
      console.log(result);
      navigate("/home");
    } catch (err) {
      const error = err.response.data;
      console.log(error);
    }
  };

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isValid: isFormValid }
  } = useForm<Inputs>();
  const onSubmit: SubmitHandler<Inputs> = (data) => { signup_user(data); };

  const getUsernameStatusIcon = () => {
    if (username.length === 0) return null;
    if (!validUsername) return <XCircle className="h-4 w-4 text-destructive" />;
    if (isUnique) return <CheckCircle2 className="h-4 w-4 text-emerald-500" />;
    return <Loader2 className="h-4 w-4 text-muted-foreground animate-spin" />;
  };

  return (
    <div className="flex min-h-screen">
      {/* Left branding panel */}
      <div className="hidden lg:flex lg:w-[45%] bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700 p-10 xl:p-14 flex-col justify-between relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(255,255,255,0.12),transparent_50%),radial-gradient(circle_at_20%_80%,rgba(99,102,241,0.3),transparent_50%)]" />
        <div className="absolute top-1/3 -right-20 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/3 -left-20 w-80 h-80 bg-indigo-400/10 rounded-full blur-3xl" />

        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm">
              <Zap className="h-5 w-5 text-white" />
            </div>
            <span className="text-2xl font-heading font-bold text-white">
              NoExcuse
            </span>
          </div>
          <p className="mt-2 text-violet-200 text-sm font-medium">
            Goal Execution System
          </p>
        </div>

        <div className="relative z-10 space-y-8">
          <h2 className="text-3xl xl:text-4xl font-heading font-bold text-white leading-tight">
            Start your journey toward mastery today.
          </h2>
          <div className="space-y-4">
            {["Set ambitious goals", "Track daily progress", "Measure what matters", "Adapt and improve"].map((item, i) => (
              <div key={i} className="flex items-center gap-3 text-white/90">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-xs font-bold">
                  {i + 1}
                </div>
                <span className="font-medium">{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 text-sm text-violet-200/80">
          Join thousands of goal-setters.
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 bg-background relative overflow-y-auto">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(139,92,246,0.04),transparent_60%)]" />

        <div className="w-full max-w-md relative z-10 my-8">
          {/* Mobile logo */}
          <div className="flex items-center gap-2.5 mb-8 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-500">
              <Zap className="h-4 w-4 text-white" />
            </div>
            <span className="font-heading font-bold text-lg text-gradient">NoExcuse</span>
          </div>

          <Card className="border-0 shadow-2xl shadow-primary/5 dark:shadow-none dark:border dark:border-border bg-card">
            <CardHeader className="space-y-1.5 pb-6">
              <CardTitle className="text-2xl font-heading font-bold">Create your account</CardTitle>
              <CardDescription className="text-muted-foreground">
                Enter your information to get started
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)}>
                <div className="grid gap-5">
                  <div className="grid gap-2">
                    <Label htmlFor="username" className="text-sm font-medium">Username</Label>
                    <div className="relative">
                      <Input
                        id="username"
                        type="text"
                        placeholder="your_username"
                        className={`h-11 pr-10 bg-secondary/50 border-border/60 focus:border-primary/50 focus:ring-primary/20 transition-colors ${!validUsername && username.length > 0 ? "border-destructive/50 focus:border-destructive/50" : ""} ${isUnique && validUsername ? "border-emerald-500/50 focus:border-emerald-500/50" : ""}`}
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
                      <p className={`text-xs font-medium ${validUsername && isUnique ? "text-emerald-500" : !validUsername ? "text-destructive" : "text-muted-foreground"}`}>
                        {isValid}
                      </p>
                    )}
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="name" className="text-sm font-medium">Full Name</Label>
                    <Input
                      id="name"
                      placeholder="John Doe"
                      className="h-11 bg-secondary/50 border-border/60 focus:border-primary/50 focus:ring-primary/20 transition-colors"
                      required
                      {...register("name")}
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="email" className="text-sm font-medium">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="you@example.com"
                      className="h-11 bg-secondary/50 border-border/60 focus:border-primary/50 focus:ring-primary/20 transition-colors"
                      required
                      {...register("email")}
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="password" className="text-sm font-medium">Password</Label>
                    <div className="relative">
                      <Input
                        id="password"
                        className="h-11 pr-12 bg-secondary/50 border-border/60 focus:border-primary/50 focus:ring-primary/20 transition-colors"
                        type={showPassword ? "text" : "password"}
                        {...register("password")}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-1"
                      >
                        {showPassword ? <FaRegEye className="h-4 w-4" /> : <FaRegEyeSlash className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    className="w-full h-11 font-semibold bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-600 hover:to-violet-600 text-white shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/30 transition-all duration-300 border-0"
                    disabled={!isFormValid || !isUnique}
                  >
                    Create account
                  </Button>

                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <span className="w-full border-t border-border/60" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-card px-2 text-muted-foreground">or continue with</span>
                    </div>
                  </div>

                  <Button variant="outline" className="w-full h-11 font-medium border-border/60 hover:bg-accent transition-colors">
                    <FaGithub className="h-4 w-4 mr-2" />
                    GitHub
                  </Button>
                </div>

                <p className="mt-6 text-center text-sm text-muted-foreground">
                  Already have an account?{" "}
                  <Link to="/login" className="text-primary hover:text-primary/80 font-semibold transition-colors">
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