import { useState } from "react";
import Swal from "sweetalert2";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { supabase } from "../utils/supabase";
import { useNavigate } from "react-router-dom";
import { useGroceryStore } from "../hooks/groceryStore";

export function CreateList() {
  const [link, setLink] = useState(
    () => localStorage.getItem("shareLink") ?? "",
  );
  const navigate = useNavigate();
  const groceryItems = useGroceryStore((state) => state.groceryItems); // stays up to date
  const setAuth = useGroceryStore((state) => state.setAuth); // stays up to date
  const deleteList = useGroceryStore((s) => s.deleteList);
  const [copied, setCopied] = useState(false);

  async function openCreateModal() {
    const result = await Swal.fire({
      title: "Create a New List",
      input: "text",
      inputLabel: "List Name",
      inputValue: "Groceries",
      inputPlaceholder: "Enter list name...",
      showCancelButton: true,
      confirmButtonText: "Create list",
      showLoaderOnConfirm: true,
      inputValidator: (value) => {
        if (!value.trim()) return "Please enter a list name!";
      },
      preConfirm: async (listName: string) => {
        const { data, error } = await supabase.functions.invoke("grocery-api", {
          body: {
            action: "create",
            name: listName.trim(),
            // change the right-hand names to match your store
            items: groceryItems.map((item) => ({
              id: item.id,
              text: item.text,
              is_checked: item.checked,
            })),
          },
        });

        if (error) {
          let message = error.message;
          if (error instanceof FunctionsHttpError) {
            message = (await error.context.json()).error ?? message;
          }
          Swal.showValidationMessage(`Request failed: ${message}`);
          return false; // keep the modal open
        }
        return data;
      },
      allowOutsideClick: () => !Swal.isLoading(),
    });

    if (result.isConfirmed && result.value) {
      const { list, editKey } = result.value;
      const newLink = `${window.location.origin}/list/${list.id}#${editKey}`;
      localStorage.setItem("shareLink", newLink); // the key is only returned once
      setLink(newLink);
      setAuth({ listId: list.id, editKey: editKey });
      Swal.fire({
        title: "List Created!",
        html: `Shareable link:<br/><a href="${newLink}">${newLink}</a>`,
        icon: "success",
      });
      navigate(`/list/${list.id}#${editKey}`);
    }
  }

  async function confirmDeleteList() {
    const result = await Swal.fire({
      title: "Delete List?",
      text: "This can't be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Delete List",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#b83229",
    });

    if (result.isConfirmed) {
      deleteList();
      localStorage.deleteItem("shareLink");
      setLink('');
      navigate(`/`);
    }
  }

  const handleCopy = async (text: string) => {
    console.log(copied)
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  return (
    <div>
      {link ? (
        <>
          <p className="modal-desc">
            Your list link: <a href={link} target="_blank">Visit Link</a>
          </p>
          <div className="btn-group">
            <button onClick={() => handleCopy(link)} className="active-btn">
              Copy Link
            </button>
            <button onClick={confirmDeleteList} className="active-btn">
              Delete Link
            </button>
          </div>
        </>
      ) : (
        <button type="button" className="active-btn" onClick={openCreateModal}>
          Make Shareable Link
        </button>
      )}
    </div>
  );
}
