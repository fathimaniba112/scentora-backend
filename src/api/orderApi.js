import axios from "./axiosInstance"; // your axios with token interceptor

export const getMyOrders = () => {
  return axios.get("/orders/my-orders");
};
