import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaRegEye, FaRegEyeSlash, FaGoogle } from "react-icons/fa";
import axios from "axios";
import { useDispatch } from "react-redux";
import { changeUser } from '../../redux/slices/userSlice';
import { 
  Zap, 
  Clock, 
  Sparkles 
} from "lucide-react";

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
  } = useForm<Inputs>();
  const onSubmit: SubmitHandler<Inputs> = ({ login, password }) =>
    login_user(login, password);

  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const login_user = async (login: string, password: string) => {
    setErrorMsg(null);
    try {
      const result = await axios({
        method: 'post',
        url: '/api/auth/login',
        data: {
          login,
          password,
        },
        withCredentials: true
      });
      dispatch(changeUser(result.data));
      navigate("/home");
    } catch (err: any) {
      console.error("Login error", err);
      setErrorMsg(err?.response?.data?.message || "Invalid username or password");
    }
  };

  return (
    <div className="flex min-h-screen bg-[#090B10]">
      {/* Left branding & Product Preview panel */}
      <div className="hidden lg:flex lg:w-[46%] bg-[#0D0F15] border-r border-[#202530] p-10 xl:p-14 flex-col justify-between relative overflow-hidden">
        {/* Ambient violet radial glow */}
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

        {/* Hero Product Preview Mockup */}
        <div className="relative z-10 space-y-6 my-auto max-w-md">
          <div className="space-y-2">
            <h2 className="text-3xl font-semibold text-[#F4F5F8] tracking-tight leading-snug">
              Turn ambitious goals into daily progress.
            </h2>
            <p className="text-sm text-[#969DAD] leading-relaxed">
              Break multi-month learning targets into sequential topics and execute without ambiguity.
            </p>
          </div>

          {/* Product illustration cards */}
          <div className="space-y-3 pt-2">
            {/* Active Topic Card Preview */}
            <div className="rounded-xl border border-[#282E3B] bg-[#151821] p-3.5 shadow-lg">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#8B7CFF] bg-[#24203C] px-2 py-0.5 rounded-full">
                  Topic 2 • Road to FAANG
                </span>
                <span className="text-[#34D399] font-mono text-[11px] font-semibold">75% Complete</span>
              </div>
              <div className="text-sm font-semibold text-[#F4F5F8]">
                Dynamic Programming & State Machines
              </div>
            </div>

            {/* Next Task Card Preview */}
            <div className="rounded-xl border border-[#8B7CFF] bg-[#24203C]/30 p-3.5 shadow-[0_0_15px_rgba(139,124,255,0.08)]">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#8B7CFF]">
                  <Sparkles className="h-2.5 w-2.5" />
                  Up Next Today
                </span>
                <span className="text-[11px] text-[#969DAD] flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  35 mins
                </span>
              </div>
              <div className="text-sm font-semibold text-[#F4F5F8]">
                Coin Change II — Unbounded Knapsack
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-3 text-xs text-[#70798B]">
          <span>Plan</span>
          <span className="h-1 w-1 rounded-full bg-[#70798B]/50" />
          <span>Execute</span>
          <span className="h-1 w-1 rounded-full bg-[#70798B]/50" />
          <span>Measure</span>
          <span className="h-1 w-1 rounded-full bg-[#70798B]/50" />
          <span>Adapt</span>
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 bg-[#090B10] relative">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="w-full max-w-md relative z-10"
        >
          {/* Mobile logo */}
          <div className="flex items-center gap-2.5 mb-8 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#24203C] text-[#8B7CFF] border border-[#8B7CFF]/40">
              <Zap className="h-4 w-4" />
            </div>
            <span className="font-bold text-lg text-[#F4F5F8]">NoExcuse</span>
          </div>

          <Card className="border border-[#282E3B] bg-[#151821] shadow-xl">
            <CardHeader className="space-y-1.5 pb-6">
              <CardTitle className="text-2xl font-semibold text-[#F4F5F8]">Welcome back</CardTitle>
              <CardDescription className="text-xs text-[#969DAD]">
                Enter your credentials to access your execution workspace
              </CardDescription>
            </CardHeader>
            <CardContent>
              {errorMsg && (
                <div className="mb-4 p-3 rounded-lg border border-[#F87171]/20 bg-[#F87171]/10 text-xs text-[#F87171]">
                  {errorMsg}
                </div>
              )}

              <div className="grid gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="username" className="text-xs font-medium text-[#969DAD]">
                    Username
                  </Label>
                  <Input
                    id="username"
                    type="text"
                    placeholder="your_username"
                    className="h-10 bg-[#0D0F15] border-[#282E3B] text-[#F4F5F8] focus:border-[#8B7CFF] text-sm"
                    required
                    {...register("login")}
                  />
                </div>
                <div className="grid gap-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password" className="text-xs font-medium text-[#969DAD]">
                      Password
                    </Label>
                    <Link
                      to="/"
                      className="text-xs text-[#8B7CFF] hover:underline font-medium"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <div className="relative">
                    <Input
                      id="password"
                      className="h-10 pr-10 bg-[#0D0F15] border-[#282E3B] text-[#F4F5F8] focus:border-[#8B7CFF] text-sm"
                      type={showPassword ? "text" : "password"}
                      {...register("password")}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#70798B] hover:text-[#F4F5F8] transition-colors p-1"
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
                  className="w-full h-10 font-semibold bg-[#8B7CFF] hover:bg-[#9B8EFF] text-[#090B10] text-sm rounded-lg transition-all"
                >
                  Sign in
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
                  <FaGoogle className="h-3.5 w-3.5 mr-2" />
                  Google
                </Button>
              </div>
              <p className="mt-6 text-center text-xs text-[#969DAD]">
                Don&apos;t have an account?{" "}
                <Link
                  to="/signup"
                  className="text-[#8B7CFF] hover:underline font-semibold"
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

export default Login;
