const orderMarks=[];function markOrder(kind,x,y,id=null){orderMarks.push({kind,x,y,id,t0:performance.now()});if(orderMarks.length>24)orderMarks.shift()}export{markOrder,orderMarks};
