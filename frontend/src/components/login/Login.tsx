import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaRegEye, FaRegEyeSlash, FaGoogle } from "react-icons/fa";
import axios from "axios";
import { useDispatch } from "react-redux";
import { changeUser } from '../../redux/slices/userSlice';
import { Zap } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useForm, SubmitHandler } from "react-hook-form";

type Inputs = {
  login: string;
  password: string;
};

export function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<Inputs>();
  const onSubmit: SubmitHandler<Inputs> = ({ login, password }) =>
    login_user(login, password);

  const [showPassword, setShowPassword] = useState(false);

  const login_user = async (login: string, password: string) => {
    try {
      const result = await axios({
        method: 'post',
        url: '/api/auth/login',
        data: {
          login,
          password,
        },
        withCredentials: true // This enables sending cookies with cross-origin requests
      });
      console.log(result);
      dispatch(changeUser(result.data));
      navigate("/home");
    } catch (err) {
      console.log("error", err);
    }
  };

  return (
    <div className="flex min-h-screen">
      {/* Left branding panel */}
      <div className="hidden lg:flex lg:w-[45%] bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 p-10 xl:p-14 flex-col justify-between relative overflow-hidden">
        {/* Ambient glow */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.12),transparent_50%),radial-gradient(circle_at_80%_80%,rgba(139,92,246,0.3),transparent_50%)]" />
        <div className="absolute top-1/4 -left-20 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-20 w-80 h-80 bg-violet-400/10 rounded-full blur-3xl" />

        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm">
              <Zap className="h-5 w-5 text-white" />
            </div>
            <span className="text-2xl font-heading font-bold text-white">
              NoExcuse
            </span>
          </div>
          <p className="mt-2 text-indigo-200 text-sm font-medium">
            Goal Execution System
          </p>
        </div>

        <div className="relative z-10 space-y-6">
          <blockquote className="text-3xl xl:text-4xl font-heading font-bold text-white leading-tight">
            "The secret of getting ahead is getting started."
          </blockquote>
          <p className="text-indigo-200 font-medium">— Mark Twain</p>
        </div>

        <div className="relative z-10 flex items-center gap-3 text-sm text-indigo-200/80">
          <span>Plan</span>
          <span className="h-1 w-1 rounded-full bg-indigo-300/50" />
          <span>Track</span>
          <span className="h-1 w-1 rounded-full bg-indigo-300/50" />
          <span>Measure</span>
          <span className="h-1 w-1 rounded-full bg-indigo-300/50" />
          <span>Adapt</span>
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 bg-background relative">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(99,102,241,0.04),transparent_60%)]" />

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="w-full max-w-md relative z-10"
        >
          {/* Mobile logo */}
          <div className="flex items-center gap-2.5 mb-8 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-500">
              <Zap className="h-4 w-4 text-white" />
            </div>
            <span className="font-heading font-bold text-lg text-gradient">NoExcuse</span>
          </div>

          <Card className="border-0 shadow-2xl shadow-primary/5 dark:shadow-none dark:border dark:border-border bg-card">
            <CardHeader className="space-y-1.5 pb-6">
              <CardTitle className="text-2xl font-heading font-bold">Welcome back</CardTitle>
              <CardDescription className="text-muted-foreground">
                Enter your credentials to access your account
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-5">
                <div className="grid gap-2">
                  <Label htmlFor="username" className="text-sm font-medium">
                    Username
                  </Label>
                  <Input
                    id="username"
                    type="text"
                    placeholder="your_username"
                    className="h-11 bg-secondary/50 border-border/60 focus:border-primary/50 focus:ring-primary/20 transition-colors"
                    required
                    {...register("login")}
                  />
                </div>
                <div className="grid gap-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password" className="text-sm font-medium">
                      Password
                    </Label>
                    <Link
                      to="/"
                      className="text-xs text-primary hover:text-primary/80 transition-colors font-medium"
                    >
                      Forgot password?
                    </Link>
                  </div>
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
                      {showPassword ? (
                        <FaRegEye className="h-4 w-4" />
                      ) : (
                        <FaRegEyeSlash className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
                <Button
                  type="submit"
                  className="w-full h-11 font-semibold bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-600 hover:to-violet-600 text-white shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/30 transition-all duration-300 border-0"
                >
                  Sign in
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
                  <FaGoogle className="h-4 w-4 mr-2" />
                  Google
                </Button>
              </div>
              <p className="mt-6 text-center text-sm text-muted-foreground">
                Don&apos;t have an account?{" "}
                <Link
                  to="/signup"
                  className="text-primary hover:text-primary/80 font-semibold transition-colors"
                >
                  Sign up
                </Link>
              </p>
            </CardContent>
          </Card>
        </form>
      </div>
    </div>
  );
}
