import { useEffect, useState} from 'react'
import { ToastContainer, toast } from 'react-toastify';
import './App.css'

type Item = {
  id:string,
  text:string,
  checked:boolean
}

function App() {
  let [groceryItem, setGroceryItem] = useState<string>("");
  let [groceryItems, setGroceryItems] = useState<Item [] | null>(null);

  const addItem = () => {
    if(groceryItem === "" || groceryItem === null ) {toast.error("Add Grocery Item!"); return;};
     setGroceryItems(prev => { return (Array.isArray(prev)) ? [...prev, {id:crypto.randomUUID(), text:groceryItem, checked:false}] : [{id:crypto.randomUUID(), text:groceryItem, checked:false}]});
     setGroceryItem("");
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
  const resetList = ()=> {
    setGroceryItems(prev => {
      return prev ? prev.map((it:Item)=> {return {...it, checked:false}}) : prev;
    })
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
            <input type="button" className='danger' value="Reset" onClick={resetList}/>
            <input type="button" className='danger' value="Clear Completed "/>
            <input type="button" className='danger' value="Remove All" />
          </div>
        </section>
          
        <section>
            <ul className='itemList'>
              {
                groceryItems?.map((item)=> {
                  return (
                  <li className={`item ${item.checked ? "disabled" : ""}`}>
                    <div>
                      <input type="checkbox" name={item.text} checked={item.checked} onClick={()=> checkItem(item.id)}
                      />
                      <p> {item.text} </p>

                    </div>
                    <button onClick={()=> deleteItem(item.id)}> X</button>
                  </li>
                  )
                 
                })
              }
            </ul>
        </section>
      </main>
      <ToastContainer />
    </>
  )
}

export default App
