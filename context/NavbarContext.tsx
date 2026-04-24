"use client";
import { createContext, useState, useContext } from "react";

type NavbarContextType = {
  title: string;
  description: string;
  setTitle: (t: string) => void;
  setDescription: (d: string) => void;
};

export const NavbarContext = createContext<NavbarContextType>({
  title: "",
  description: "",
  setTitle: () => {},
  setDescription: () => {},
});

export const NavbarProvider = ({ children }: { children: React.ReactNode }) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  return (
    <NavbarContext.Provider
      value={{ title, setTitle, description, setDescription }}
    >
      {children}
    </NavbarContext.Provider>
  );
};