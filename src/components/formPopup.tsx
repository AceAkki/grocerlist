import { useState } from "react";
import Swal from "sweetalert2";
import { supabase } from "../utils/supabase";
import {useGroceryStore} from "../hooks/groceryStore";

export function CreateList() {
  const [link, setLink] = useState("");
  const groceryItems = useGroceryStore.getState().groceryItems;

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
        if (!value || !value.trim()) {
          return "Please enter a list name!";
        }
      },
      preConfirm: async (listName) => {
        try {
          const { data, error } = await supabase.functions.invoke("grocery-api", {
            body: {  "action": "create", name: listName.trim(), items: [groceryItems] },
          });

          if (error) {
            throw new Error(error.message);
          }

          return data;
        } catch (err: any) {
          Swal.showValidationMessage(`Request failed: ${err.message}`);
        }
      },
      allowOutsideClick: () => !Swal.isLoading(),
    });

    if (result.isConfirmed && result.value) {
      const data = result.value;
      const generatedLink = `${window.location.origin}/list/${data.list.id}#${data.editKey}`;
      setLink(generatedLink);

      // Optional: Show a success popup with the link
      Swal.fire({
        title: "List Created!",
        html: `Shareable link:<br/><a href="${generatedLink}">${generatedLink}</a>`,
        icon: "success",
      });
    }
  }

  return (
    <div>
      <button type="button" onClick={openCreateModal}>
        Make Shareable Link
      </button>

      {link && (
        <p>
          Your list link: <a href={link}>{link}</a>
        </p>
      )}
    </div>
  );
}