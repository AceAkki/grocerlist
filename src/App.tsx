import { useEffect, useState } from "react";
import { useShallow } from "zustand/shallow";
import { useParams, useLocation } from "react-router-dom";
import Swal from "sweetalert2";
import { swalToast } from "./utils/global";
import { CreateList } from "./components/formPopup";
import { useGroceryStore } from "./hooks/groceryStore";
import favIcon from "/favicon.svg";
import * as Lucide from "lucide-react";
import "./App.css";
import "./sweetAlertCustom.css";

function App() {
  let [groceryItem, setGroceryItem] = useState<string>("");
  // let [groceryItems, setGroceryItems] = useState<Item[] | null>(null);
  const [isShareOpen, setIsShareOpen] = useState(false);

  const { listID } = useParams();
  const { hash } = useLocation();
  const cleanHash = hash.replace("#", "");

  const {
    groceryItems,
    fetchGroceryItems,
    addItemState,
    checkItemState,
    deleteItemState,
    removeCompletedState,
    resetListState,
    emptyListState,
  } = useGroceryStore(
    useShallow((state) => ({
      groceryItems: state.groceryItems,
      fetchGroceryItems: state.fetchGroceryItems,
      addItemState: state.addItem,
      checkItemState: state.checkItem,
      deleteItemState: state.deleteItem,
      removeCompletedState: state.removeCompleted,
      resetListState: state.resetList,
      emptyListState: state.emptyList,
    })),
  );

  const setAuth = useGroceryStore((state) => state.setAuth);

  useEffect(() => {
    setAuth({ listId: listID ?? "", editKey: cleanHash });
    if (!listID || !cleanHash) return;

    const load = () =>
      fetchGroceryItems({ listId: listID, editKey: cleanHash });
    load();
    const timer = setInterval(load, 5000);
    return () => clearInterval(timer);
  }, [listID, cleanHash]);

  const addItem = async () => {
    if (groceryItem === "" || groceryItem === null) {
      swalToast({ iconType: "error", message: "Add Grocery Item!" });
      return;
    }
    addItemState({
      listId: listID as string,
      editKey: cleanHash,
      groceryItem: groceryItem,
    });
    setGroceryItem("");
    swalToast({ iconType: "success", message: "Item added!" });
  };
  const checkItem = (itemID: string) => {
    checkItemState(itemID);
    swalToast({ iconType: "success", message: "Item Purchased!" });
  };
  const deleteItem = (itemID: string) => {
    deleteItemState({ listId: listID as string, editKey: cleanHash, itemID });
    swalToast({ iconType: "success", message: "Item Deleted!" });
  };
  async function confirmRemoveCompleted() {
    const result = await Swal.fire({
      title: "Remove Completed?",
      text: "This can't be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Remove Completed",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#b83229",
    });

    if (result.isConfirmed) {
      removeCompletedState();
    }
  }
  async function confirmResetList() {
    const result = await Swal.fire({
      title: "Reset List?",
      text: "This can't be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Reset List",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#b83229",
    });

    if (result.isConfirmed) {
      resetListState();
    }
  }
  async function confirmRemoveAll() {
    const result = await Swal.fire({
      title: "Remove all items?",
      text: "This can't be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Remove all",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#b83229",
    });

    if (result.isConfirmed) {
      emptyListState();
    }
  }

  return (
    <>
      <header>
        <img src={favIcon} width={64} height={64}/>
        <h1>GrocerList</h1>
      </header>
      <main className="container">
        <section className="input-sec">
          <div className="input-grp">
            <div>
              <input
                type="text"
                placeholder="grocery items"
                value={groceryItem}
                onChange={(e) => {
                  setGroceryItem(e.target.value);
                }}
              />
            </div>
            <div>
              <button
                type="button"
                id="Add"
                onClick={addItem}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                }}
              >
                <Lucide.Plus size={18} />
                Add
              </button>
            </div>
          </div>
          <div className="input-grp">
            <button
              type="button"
              className="danger icon"
              onClick={confirmResetList}
            >
              <Lucide.RotateCcw size={18} />
              Reset
            </button>

            <button
              type="button"
              className="danger icon"
              onClick={confirmRemoveCompleted}
            >
              <Lucide.Eraser size={18} />
              Prune
            </button>
            <button
              type="button"
              className="danger icon"
              onClick={confirmRemoveAll}
            >
              <Lucide.OctagonX size={18} />
              Wipe
            </button>
          </div>
        </section>

        <section>
          <ul className="itemList">
            {groceryItems?.map((item) => {
              return (
                <li
                  className={`item ${item.checked ? "disabled" : ""}`}
                  key={item.id}
                >
                  <div>
                    <input
                      type="checkbox"
                      name={item.text}
                      checked={item.checked}
                      onChange={() => checkItem(item.id)}
                    />
                    <p> {item.text} </p>
                  </div>
                  <button
                    onClick={() => deleteItem(item.id)}
                    className="danger icon"
                  >
                    <Lucide.CircleX size={16}/>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <button
          className="active-btn floating-share-btn"
          onClick={() => setIsShareOpen(true)}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="18" cy="5" r="3" />
            <circle cx="6" cy="12" r="3" />
            <circle cx="18" cy="19" r="3" />
            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
            <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
          </svg>
          Share List
        </button>

        {isShareOpen && (
          <div className="modal-backdrop" onClick={() => setIsShareOpen(false)}>
            <div className="modal-box" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3>Share with others</h3>
                <button
                  className="close-btn icon"
                  onClick={() => setIsShareOpen(false)}
                  aria-label="Close"
                >
                  <Lucide.CircleX size={20}/>
                </button>
              </div>

              <p className="modal-desc">
                Create a link to share this grocery list with family or
                roommates.
              </p>

              <CreateList />
            </div>
          </div>
        )}
      </main>
    </>
  );
}

export default App;
