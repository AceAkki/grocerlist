import {useState} from 'react'
import Swal, { type SweetAlertIcon } from "sweetalert2";

import { CreateList } from './components/formPopup';
import './App.css';
import './sweetAlertCustom.css';

type Item = {
  id:string,
  text:string,
  checked:boolean
}

function App() {
  let [groceryItem, setGroceryItem] = useState<string>("");
  let [groceryItems, setGroceryItems] = useState<Item [] | null>(null);

  const swalToast = ({iconType, message}:{iconType:SweetAlertIcon, message:string}):void => {
    Swal.fire({
      toast: true,
      position: "top-end",
      icon: iconType,
      title: message,
      showConfirmButton: false,
      timer: 2200,
      timerProgressBar: true,
    });
  }
  const addItem = () => {
    if(groceryItem === "" || groceryItem === null ) {swalToast({iconType:'error' ,message:"Add Grocery Item!"}); return;};
     setGroceryItems(prev => { return (Array.isArray(prev)) ? [...prev, {id:crypto.randomUUID(), text:groceryItem, checked:false}] : [{id:crypto.randomUUID(), text:groceryItem, checked:false}]});
     setGroceryItem("");
     swalToast({iconType:"success", message:"Item added!"});
  }
  const checkItem = (itemID:string)=> {
    setGroceryItems(prev => {
      if (!Array.isArray(prev)) return prev;
      let mapList = prev.map((it:Item)=> (it.id === itemID) ? {...it, checked:it.checked ? false : true} : it );
      return mapList;
    })
  }
  const deleteItem = (itemID:string)=> {
    setGroceryItems(prev => {
      return prev ? prev.filter(it => it.id !== itemID) : prev;
    })
  }
  const removeCompleted = ()=> {
    setGroceryItems(prev => {
      return prev ? prev.filter((it:Item) => { if (!it.checked) return it }) : prev;
    })
  }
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
      removeCompleted();
    }
  }
  const resetList = ()=> {
    setGroceryItems(prev => {
      return prev ? prev.map((it:Item)=> {return {...it, checked:false}}) : prev;
    })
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
      resetList();
    }
  }
  const emptyList = ()=> {
    setGroceryItems(null)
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
      emptyList();
    }
  }

  return (
    <>
      <header>
        <h1>
          GrocerList
        </h1>
      </header>
      <main className='container'>
        <section className='input-sec'>
          <div className='input-grp'>
            <div>
              <input type="text" placeholder='grocery items' value={groceryItem} onChange={(e) => {
                setGroceryItem(e.target.value);
              }}/>
            </div>
            <div>
              <input type="button" value="Add" id='Add' onClick={addItem}/>
            </div>
          </div>
          <div className='input-grp'>
            <input type="button" className='danger' value="Reset" onClick={confirmResetList}/>
            <input type="button" className='danger' value="Clear Completed" onClick={confirmRemoveCompleted}/>
            <input type="button" className='danger' value="Remove All" onClick={confirmRemoveAll}/>
          </div>
        </section>
          
        <section>
            <ul className='itemList'>
              {
                groceryItems?.map((item)=> {
                  return (
                  <li className={`item ${item.checked ? "disabled" : ""}`} key={item.id}>
                    <div>
                      <input type="checkbox" name={item.text}  defaultChecked={false} checked={item.checked} onChange={()=> checkItem(item.id)}
                      />
                      <p> {item.text} </p>

                    </div>
                    <button onClick={()=> deleteItem(item.id)} className='danger'> X</button>
                  </li>
                  )
                 
                })
              }
            </ul>
        </section>

        <section>
          <p>
            Share with others
          </p>
          <CreateList />
        </section>
        
      </main>
    </>
  )
}

export default App
