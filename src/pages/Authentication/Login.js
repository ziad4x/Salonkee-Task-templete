import React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import AuthServices from "../../services/auth/authServices";
import { setCredentials } from "../../slices/auth/login/authSlice";
import Input from "../../Components/Common/Input";


const loginSchema = z.object({
    email: z.string().email("Please enter a valid email"),
    password: z.string().min(6, "Password must be at least 6 characters"),
});

const LoginPage = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [errorMessage,setErrorMessage] = React.useState("");

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm({
        resolver: zodResolver(loginSchema),
    });

    const onSubmit = async (data) => {
        try {
            const res = await AuthServices.Login(data);
            dispatch(setCredentials(res));
            localStorage.setItem("token", res.token);
            navigate("/");
        } catch (error) {
            console.error("Login failed:", error);
            setErrorMessage(error.response.data.message);
        }
    };


    return (
        <div className="flex w-full min-h-screen items-center justify-center px-sm md:px-md lg:px-0 bg-gradient-to-br from-pri/50 via-sec/90 to-thd/40 relative">
            <div className="w-full lg:max-w-2xl bg-white backdrop-blur-xl rounded-3xl shadow-2xl p-10 border border-white/40 flex flex-col gap-6 relative z-[9999]">

                <h1 className="text-3xl font-bold text-center text-pri">
                    Salon Admin Login
                </h1>
                <p className="text-center text-gray-600 text-sm">
                    Welcome back 👋 Please enter your credentials
                </p>

                <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5 mt-2">
                    <Input
                        label="Email"
                        type="email"
                        {...register("email")}
                        error={errors.email?.message}
                    />

                    <Input
                        label="Password"
                        type="password"
                        {...register("password")}
                        error={errors.password?.message}
                    />
{
    errorMessage &&<div><p className="text-red-500 text-center flex justify-center ">{errorMessage}</p></div>
}
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full py-3 cursor-pointer rounded-xl bg-gradient-to-r from-pri to-thd hover:from-thd hover:to-pri text-white font-semibold transition-all duration-300 shadow-md hover:shadow-lg hover:scale-[1.02]"
                    >
                        {isSubmitting ? "Logging in..." : "Login"}
                    </button>
                </form>

                <p className="text-center text-sm text-gray-500 mt-2">
                    Forgot your password?{" "}
                    <span className="text-pri hover:underline cursor-pointer">
                        Reset here
                    </span>
                </p>
            </div>
        </div>
    );
};

export default LoginPage;