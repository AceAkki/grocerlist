import { useEffect, useState } from "react";
import { useShallow } from "zustand/shallow";
import { useParams, useLocation } from 'react-router-dom';
import Swal from "sweetalert2";
import { swalToast } from './utils/global';
import { CreateList } from "./components/formPopup";
import {useGroceryStore} from "./hooks/groceryStore";
import "./App.css";
import "./sweetAlertCustom.css";

function App() {
  let [groceryItem, setGroceryItem] = useState<string>("");
  // let [groceryItems, setGroceryItems] = useState<Item[] | null>(null);
  const [isShareOpen, setIsShareOpen] = useState(false);

  const { listID } = useParams();
  const { hash } = useLocation();
  const cleanHash = hash.replace('#', '');

  const {groceryItems, fetchGroceryItems, addItemState, checkItemState, deleteItemState, removeCompletedState,resetListState, emptyListState} = useGroceryStore(
    useShallow((state) => ({
    groceryItems: state.groceryItems,
    fetchGroceryItems:state.fetchGroceryItems,
    addItemState: state.addItem,
    checkItemState: state.checkItem,
    deleteItemState: state.deleteItem,
    removeCompletedState:state.removeCompleted,
    resetListState:state.resetList,
    emptyListState:state.emptyList,
    }))
  );

  useEffect(()=> {
    if(listID && cleanHash ) {
      let items = fetchGroceryItems({listId:listID, editKey:cleanHash});
      console.log(items);
    };
  }, [groceryItems])

  const addItem = async () => {
    if (groceryItem === "" || groceryItem === null) {
      swalToast({ iconType: "error", message: "Add Grocery Item!" });
      return;
    }
    addItemState({listId:listID as string, editKey:cleanHash ,groceryItem:groceryItem});
    setGroceryItem("");
    swalToast({ iconType: "success", message: "Item added!" });
  };
  const checkItem = (itemID: string) => {
    checkItemState(itemID);
    swalToast({ iconType: "success", message: "Item Purchased!" });
  };
  const deleteItem = (itemID: string) => {
    deleteItemState(itemID);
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
              <input type="button" value="Add" id="Add" onClick={addItem} />
            </div>
          </div>
          <div className="input-grp">
            <input
              type="button"
              className="danger"
              value="Reset"
              onClick={confirmResetList}
            />
            <input
              type="button"
              className="danger"
              value="Clear Completed"
              onClick={confirmRemoveCompleted}
            />
            <input
              type="button"
              className="danger"
              value="Remove All"
              onClick={confirmRemoveAll}
            />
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
                    className="danger"
                  >
                    {" "}
                    X
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

         <button 
      className="floating-share-btn" 
      onClick={() => setIsShareOpen(true)}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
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
              className="close-btn" 
              onClick={() => setIsShareOpen(false)}
              aria-label="Close"
            >
              ✕
            </button>
          </div>
          
          <p className="modal-desc">
            Create a link to share this grocery list with family or roommates.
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
