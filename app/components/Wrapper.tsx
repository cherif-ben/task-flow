
import React from "react";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

type WrapperProps = {
  children: React.ReactNode;
};

const Wrapper = ({ children }: WrapperProps) => {
  return (
    <div className="min-h-screen md:grid md:grid-cols-[5rem_1fr] lg:grid-cols-[16rem_1fr]">
      <Sidebar />
      
      <div className="flex flex-col w-full min-w-0">
        <Navbar />

        <main className="px-3 py-4 sm:px-5 md:px-[7%] lg:px-[8%] md:mt-6 mb-10 flex-1">
          <ToastContainer 
          position="top-right"
          autoClose={5000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          pauseOnHover
          draggable
          />
          {children}
        </main>
      </div>
    </div>
  );
};

export default Wrapper;
