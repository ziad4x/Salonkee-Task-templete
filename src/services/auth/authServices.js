
import axiosInstance, { authInstance } from "../axiosInstance";

const AuthServices = {
    Login: async (data) => {
        const res = await authInstance.post('/auth/login', data);
        console.log("reeees",res)
        return res.data;
    },
    logout: async () => {
        await axiosInstance.post('/auth/login');

        localStorage.removeItem('token');
    }
}
export default AuthServices;