// Install as window.myLineBridge at mount time inside storefront-element.js.
// The owner receives the Wix cart response through shop-cart-request.
export function myLineBridge(owner,cartSourceState){
  return {
    get landing(){return cartSourceState.landing},
    track(step){
      if(['search','route','preview','format','confirm','cart-ok','cart-fail'].includes(step))
        owner.measure('count','myline-'+step,'/my-line')
    },
    async request(op,fields){
      if(!owner.revealed||owner.busy||!['get','add'].includes(op))throw Error('BRIDGE_NOT_READY')
      if(op==='add'&&owner.uncertain)throw Error('UPDATE_NOT_CONFIRMED')
      owner.busy=true
      try{
        if(op==='add'){
          await cartSourceState.ready
          if(!cartSourceState.landing)fields={...fields,src:''}
        }
        const response=await owner.request(op,fields)
        if(!response.cart||owner.uncertain)throw Error('UPDATE_NOT_CONFIRMED')
        return response.cart
      }finally{owner.busy=false}
    }
  }
}
