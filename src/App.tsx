import { useState } from 'react'
import './App.css'

type Item = {
  id:string,
  text:string,
  checked:boolean
}

function App() {
  let [groceryItem, setGroceryItem] = useState<string>("");
  let [groceryItems, setGroceryItems] = useState<Item [] | null>(null);

  const checkItem = (itemID:string)=> {
    setGroceryItems(prev => {
      if (!Array.isArray(prev)) return prev;
      let mapList = prev.map((it:Item)=> (it.id === itemID) ? {...it, checked:true} : it );
      return mapList;
    })
  }
  const deleteItem = (itemID:string)=> {
    setGroceryItems(prev => {
      return prev ? prev.filter(it => it.id !== itemID) : prev;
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
            <input type="text" placeholder='grocery items' value={groceryItem} onChange={(e) => {
              setGroceryItem(e.target.value);
            }}/>
            <input type="button" value="Add" id='Add' onClick={() => {
              setGroceryItems(prev => { return (Array.isArray(prev)) ? [...prev, {id:crypto.randomUUID(), text:groceryItem, checked:false}] : [{id:crypto.randomUUID(), text:groceryItem, checked:false}]});
              setGroceryItem("");
            }}/>
          </div>
          <div className='input-grp'>
            <input type="button" value="Reset" id='Reset'/>
            <input type="button" value="Remove All" id='removeAll'/>
          </div>
        </section>
          
        <section>
            <ul className='itemList'>
              <li>
                List Item
              </li>
              {
                groceryItems?.map((item)=> {
                  return (
                  <li className='item'>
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
    </>
  )
}

export default App
