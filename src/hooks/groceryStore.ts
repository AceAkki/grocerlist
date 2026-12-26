import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { supabase } from "../utils/supabase";
import type { Item } from "../types"

type BaseAPIBody = { listId: string, editKey: string };
type itemParam = BaseAPIBody & { groceryItem: string };
interface GroceryStore {
    groceryItems: Item[],
    fetchGroceryItems: ({ listId, editKey }: BaseAPIBody) => void;
    addItem: ({ listId, editKey, groceryItem }: itemParam) => void;
    checkItem: (itemID: string) => void;
    deleteItem: (itemID: string) => void;
    removeCompleted: () => void;
    resetList: () => void;
    emptyList: () => void;
}

export const useGroceryStore = create<GroceryStore>()(
    persist(
        (set) => ({
            groceryItems: [],
            fetchGroceryItems: async ({ listId, editKey }) => {
                const { data, error } = await supabase.functions.invoke("grocery-api", {
                    body: {
                        "action": "get",
                        listId: listId,
                        editKey: editKey,
                    },
                });
                set((state) => ({ groceryItems: data.items ?? state.groceryItems }));
            },
            addItem: async ({ listId, editKey, groceryItem }) => {
                const newItem = {
                    id: crypto.randomUUID(),
                    text: groceryItem,
                    checked: false,
                };

                set((state) => ({
                    groceryItems: [...state.groceryItems, newItem],
                }));

                const { error } = await supabase.functions.invoke("grocery-api", {
                    body: {
                        action: "add",
                        listId,
                        editKey,
                        id: newItem.id,
                        text: newItem.text,
                    },
                });

                if (error) {
                    console.error("Failed to add item:", error);
                    console.error("Status:", error.context?.status);
                    try {
                        console.error("Body:", await error.context?.json());
                    } catch {
                        console.error("Text:", await error.context?.text());
                    }
                    // Roll back the optimistic update if the API call fails
                    set((state) => ({
                        groceryItems: state.groceryItems.filter((item) => item.id !== newItem.id),
                    }));
                }

            },


            checkItem: (itemID) =>
                set((state) => ({
                    groceryItems: state.groceryItems
                        ? state.groceryItems.map((it) =>
                            it.id === itemID ? { ...it, checked: !it.checked } : it
                        )
                        : [],
                })),
            deleteItem: (itemID) => {
                set((state) => ({
                    groceryItems: state.groceryItems ? state.groceryItems.filter((it) => it.id !== itemID) : state.groceryItems
                }));
            },
            removeCompleted: () => {
                set((state) => ({
                    groceryItems: state.groceryItems
                        ? state.groceryItems.filter((it: Item) => {
                            if (!it.checked) return it;
                        })
                        : state.groceryItems
                }));
            },
            resetList: () => {
                set((state) => ({
                    groceryItems: state.groceryItems ? state.groceryItems.map((it) => { return { ...it, checked: false } }) : state.groceryItems
                }));
            },
            emptyList: () => {
                set(() => ({
                    groceryItems: []
                }))
            }
        }),
        {
            name: 'grocery-storage', // unique storage key
        },
    ),
)

