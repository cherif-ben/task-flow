"use client";

import Image from "next/image";
import Wrapper from "./components/Wrapper";
import { useState } from "react";
import { createProject } from "./actions";
import { useUser } from "@clerk/nextjs";
import { toast } from "react-toastify";
import { FolderGit2 } from "lucide-react";

export default function Home() {
  const { user } = useUser();
  const email = user?.primaryEmailAddress?.emailAddress as string;
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const handleSubmit = async () => {
    try {
      const modal = document.getElementById("my_modal_3") as HTMLDialogElement;
      const project = await createProject(name, description, email);
      if (modal) {
        modal.close();
      }
      setName("");
      setDescription("");
      toast.success("Projet créé avec succès !");
    } catch (error) {
      console.error("error creating project:", error);
    }
  };
  return (
    <Wrapper>
      <div>
        {/* You can open the modal using document.getElementById('ID').showModal() method */}
        <button
          className="btn"
          onClick={() =>
            (
              document.getElementById("my_modal_3") as HTMLDialogElement
            ).showModal()
          }
        >
          Nouveau Projet <FolderGit2 />
        </button>
        <dialog id="my_modal_3" className="modal">
          <div className="modal-box">
            <form method="dialog">
              {/* if there is a button in form, it will close the modal */}
              <button className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2">
                ✕
              </button>
            </form>
            <h3 className="font-bold text-lg">Nouveau Projet</h3>
            <p className="py-4">
              Decrivez votre projet simplement grace a la description
            </p>

            <div>
              <input
                type="text"
                placeholder="Nom du projet"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="border border-base-300 input input bordered w-full mb-4
              placeholder:text-sm"
                required
              />
              <textarea
                placeholder="Description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mb-2 textarea textarea-bordered border border-base-300 w-full 
              textarea-md placeholder::text-sm"
              ></textarea>
              <button className="btn btn-primary" onClick={handleSubmit}>
                Nouveau Projet <FolderGit2 />
              </button>
            </div>
          </div>
        </dialog>
      </div>
    </Wrapper>
  );
}
