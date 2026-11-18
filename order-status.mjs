export const orderTransitions=Object.freeze({Pending:['Processing','Cancelled'],Processing:['Shipped','Cancelled'],Shipped:['Delivered'],Delivered:[],Cancelled:[]});
export function canTransition(from,to){return from===to||Boolean(orderTransitions[from]?.includes(to))}
