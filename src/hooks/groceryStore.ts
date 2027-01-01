import { create } from "zustand";
import { persist } from "zustand/middleware";
import { supabase } from "../utils/supabase";
import type { Item } from "../types";

type BaseAPIBody = { listId: string; editKey: string };
type ApiItem = { id: string; text: string; is_checked: boolean };

interface GroceryStore extends BaseAPIBody {
  groceryItems: Item[];
  setAuth: (auth: BaseAPIBody) => void;
  fetchGroceryItems: (auth: BaseAPIBody) => Promise<void>;
  addItem: (p: BaseAPIBody & { groceryItem: string }) => Promise<void>;
  checkItem: (itemID: string) => Promise<void>;
  deleteItem: (p: BaseAPIBody & { itemID: string }) => Promise<void>;
  removeCompleted: () => Promise<void>;
  resetList: () => Promise<void>;
  emptyList: () => Promise<void>;
  deleteList: () => Promise<boolean>;
}

// Saves a change to the shared list. Does nothing on a local list.
const send = async (action: string, extra: object): Promise<boolean> => {
  const { listId, editKey } = useGroceryStore.getState();
  if (!listId || !editKey) return true;

  const { error } = await supabase.functions.invoke("grocery-api", {
    body: { action, listId, editKey, ...extra },
  });
  if (error) console.error(`${action} failed:`, error);
  return !error;
};

export const useGroceryStore = create<GroceryStore>()(
  persist(
    (set, get) => ({
      listId: "",
      editKey: "",
      groceryItems: [],

      setAuth: ({ listId, editKey }) => set({ listId, editKey }),

      fetchGroceryItems: async ({ listId, editKey }) => {
        const { data, error } = await supabase.functions.invoke("grocery-api", {
          body: { action: "get", listId, editKey },
        });
        if (error) return console.error("get failed:", error);

        set({
          groceryItems: data.items.map((i: ApiItem) => ({
            id: i.id,
            text: i.text,
            checked: i.is_checked,
          })),
        });
      },

      addItem: async ({ groceryItem }) => {
        const newItem = {
          id: crypto.randomUUID(),
          text: groceryItem,
          checked: false,
        };
        set((state) => ({ groceryItems: [...state.groceryItems, newItem] }));

        const ok = await send("add", { id: newItem.id, text: newItem.text });
        if (!ok) {
          set((state) => ({
            groceryItems: state.groceryItems.filter(
              (it) => it.id !== newItem.id,
            ),
          }));
        }
      },

      checkItem: async (itemID) => {
        const item = get().groceryItems.find((it) => it.id === itemID);
        if (!item) return;
        const checked = !item.checked;

        set((state) => ({
          groceryItems: state.groceryItems.map((it) =>
            it.id === itemID ? { ...it, checked } : it,
          ),
        }));
        await send("update", { itemId: itemID, is_checked: checked });
      },

      deleteItem: async ({ itemID }) => {
        set((state) => ({
          groceryItems: state.groceryItems.filter((it) => it.id !== itemID),
        }));
        await send("remove", { itemId: itemID });
      },

      removeCompleted: async () => {
        const done = get().groceryItems.filter((it) => it.checked);
        set((state) => ({
          groceryItems: state.groceryItems.filter((it) => !it.checked),
        }));
        await Promise.all(done.map((it) => send("remove", { itemId: it.id })));
      },

      resetList: async () => {
        const done = get().groceryItems.filter((it) => it.checked);
        set((state) => ({
          groceryItems: state.groceryItems.map((it) => ({
            ...it,
            checked: false,
          })),
        }));
        await Promise.all(
          done.map((it) =>
            send("update", { itemId: it.id, is_checked: false }),
          ),
        );
      },

      emptyList: async () => {
        const all = get().groceryItems;
        set({ groceryItems: [] });
        await Promise.all(all.map((it) => send("remove", { itemId: it.id })));
      },
      deleteList: async () => {
        const prevState = {
          listId: get().listId,
          editKey: get().editKey,
          groceryItems: get().groceryItems,
        };

        // Optimistically clear local state
        set({ listId: "", editKey: "", groceryItems: [] });

        // If it was only a local list, nothing remote to delete
        if (!prevState.listId || !prevState.editKey) return true;

        const { error } = await supabase.functions.invoke("grocery-api", {
          body: {
            action: "delete",
            listId: prevState.listId,
            editKey: prevState.editKey,
          },
        });

        if (error) {
          console.error("delete failed:", error);
          set(prevState);
          return false;
        }

        return true;
      },
    }),
    { name: "grocery-storage" },
  ),
);
