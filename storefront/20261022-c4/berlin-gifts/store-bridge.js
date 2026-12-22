// Berlin gift configurators (iframe) <-> store element. storefront-element.js installs this as frame.giftBridge at mount time;
// the module reads it from window.frameElement.giftBridge. The element receives the Wix cart answer through shop-cart-request.
const STEPS=['open','search','pick','pin','style-b','preview','add','cart-ok','cart-fail'];
export function giftBridge(owner,cartSourceState,{kind,productId,path,name}){
  const row=()=>owner.catalogue?.products?.find(item=>item.productId===productId);
  return {
    productId,
    // Measurement: a step name only, never anything the buyer typed or picked.
    track(step){if(STEPS.includes(step))owner.measure('count','gift-'+kind+'-'+step,path)},
    // Price rows of this product from the catalogue the store has already read (Size x Paper).
    variants(){return (row()?.variants||[]).filter(v=>v.visible!==false&&v.inStock!==false&&Number.isFinite(v.price)).map(v=>({choices:{...v.choices},price:v.price}))},
    currency(){return row()?.currency||'EUR'},
    // The coarse source label of this page load (cart-source.js), for the "Ref:" part of the print details.
    ref(){
      try{return cartSourceState.mod?.cartSourceValue(cartSourceState.landing,globalThis.window?.__bwStoreJourneyRef||'',globalThis.window?.__bwYsFirstSrc||'')||''}catch(e){return ''}
    },
    async request(op,fields){
      if(!owner.revealed||owner.busy||op!=='add'||fields?.productId!==productId)throw Error('BRIDGE_NOT_READY')
      if(owner.uncertain)throw Error('UPDATE_NOT_CONFIRMED')
      owner.busy=true
      try{
        await cartSourceState.ready
        const response=await owner.request(op,fields)
        if(!response.cart||owner.uncertain)throw Error('UPDATE_NOT_CONFIRMED')
        return response.cart
      }finally{owner.busy=false}
    },
    added(price){owner.measure('added',{wixProductId:productId,name,priceCents:Math.round(price*100),currency:row()?.currency||'EUR',productUrl:'https://www.walkofberlin.com'+path},1)}
  }
}
