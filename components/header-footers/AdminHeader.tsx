import { NavbarContext } from "@/context/NavbarContext";
import React, { useContext } from "react";

const AdminHeader = () => {
  const { title, description } = useContext(NavbarContext);

  return (
    <div className="w-full mb-6 px-6 pt-4 bg-gray-50">
      <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-gray-600 tracking-tight">
        {title}
      </h2>
      <p className="text-gray-500 mt-1">{description}</p>
    </div>
  );
};

export default AdminHeader;
