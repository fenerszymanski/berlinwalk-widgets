// Card previews only. Native variant stock and the existing cart resolver remain authoritative.
export const COLOR_SWATCHES=Object.freeze({
 'ring spun sports grey':['#A9ACAB','Sportgrau'],
 White:['#FFFFFF','Weiß'],Natural:['#EFE6CF','Natur'],'Ice Grey':['#D9DDDC','Eisgrau'],'RS Sport Grey':['#A9ACAB','Sportgrau'],Ash:['#D2D3CF','Aschgrau'],Sand:['#CDBA94','Sand'],'Heather Dust':['#D9D1BC','Meliertes Beige'],Black:['#202020','Schwarz'],Charcoal:['#4B4F4E','Anthrazit'],'Dark Grey':['#414344','Dunkelgrau'],'Military Green':['#626A4D','Militärgrün'],'True Royal':['#00337F','Königsblau'],Navy:['#252D3F','Marineblau'],Maroon:['#5B1E2A','Weinrot'],'Forest Green':['#234232','Waldgrün']
});
export function apparelCardColors(product,native){
 if(product?.group!=='apparel'||product.apparelMedia?.version!==1)return [];
 const rows=Array.isArray(native?.variants)&&native.variants.some(row=>row?.choices&&'Color' in row.choices)?native.variants:null; // 30 Nov 2026: a single-colour product (baby tee, Size only) has no colour rows to filter by
 return Object.keys(product.apparelMedia.colors||{}).filter(color=>{
  const lead=product.apparelMedia.colors[color]?.lead;
  return COLOR_SWATCHES[color]&&lead?.kind==='garmentPreview'&&typeof lead.image==='string'&&lead.image&&(!rows||rows.some(row=>row.visible===true&&row.inStock===true&&row.choices?.Color===color));
 });
}
export function apparelCardSelection(product,selected,native){const colors=apparelCardColors(product,native);return colors.includes(selected)?selected:colors.includes(product?.apparelMedia?.defaultColor)?product.apparelMedia.defaultColor:colors[0]||null;}
export function apparelCardProduct(product,color){
 if(!apparelCardColors(product).includes(color))return product;
 const {lead,cardPhoto,productPagePhotos}=product.apparelMedia.colors[color];
 const photo=product.apparelKind==='hoodie'&&Array.isArray(productPagePhotos)&&productPagePhotos.includes(cardPhoto)
  ? product.apparelMedia.sharedGallery?.find(item=>item?.image===cardPhoto&&item.modelColor===color)
  : null;
 const target=new URL(product.productUrl);target.searchParams.set('color',color);
 return {...product,image:lead.image,alt:lead.alt,productUrl:target.href,apparelMedia:{...product.apparelMedia,defaultColor:color},cardPhoto:photo||undefined};
}
export function colorName(color,german=false){return german?COLOR_SWATCHES[color]?.[1]||color:color;}
