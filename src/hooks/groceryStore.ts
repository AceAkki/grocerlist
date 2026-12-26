import { create } from 'zustand'
import type { Item } from "../types"

interface GroceryStore {
    groceryItems: Item[],
    addItem: (groceryItem: string) => void,
    checkItem: (itemID: string) => void,
    deleteItem: (itemID: string) => void,
    removeCompleted: () => void,
    resetList: () => void,
    emptyList: () => void,
}

export const useGroceryStore = create<GroceryStore>((set) => ({
    groceryItems: [],
    addItem: (groceryItem) =>
        set((state) => ({
            groceryItems: [
                ...state.groceryItems,
                { id: crypto.randomUUID(), text: groceryItem, checked: false },
            ],
        })),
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
            groceryItems: state.groceryItems ? state.groceryItems.map((it) => {return { ...it, checked: false }}) : state.groceryItems
        }));
    },
    emptyList:() => {
        set(() => ({
            groceryItems:[]
        }))
    }
}))

