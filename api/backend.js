import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
getDatabase,
ref,
set,
push,
onValue,
get,
update
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const firebaseConfig = {
apiKey: "AIzaSyBUqI-8T8G5wSN5K6DRz1QIhn2-Vx0Yewo",
authDomain: "testing-project-e64f2.firebaseapp.com",
databaseURL: "https://testing-project-e64f2-default-rtdb.firebaseio.com",
projectId: "testing-project-e64f2",
storageBucket: "testing-project-e64f2.firebasestorage.app",
messagingSenderId: "769887310766",
appId: "1:769887310766:web:d11277fa5c90982eb7ee3f",
measurementId: "G-BQSMR6TVJ7"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

window.userPhone = "9999999999";

function updateBalance(){
  const balanceRef = ref(db,'users/'+userPhone+'/balance');

  onValue(balanceRef,(snap)=>{
    document.getElementById("balance").innerHTML =
    "₹"+(snap.val() || 0);
  })
}

updateBalance();

window.sendMoney = async function(){

  let number = document.getElementById("sendNumber").value;
  let amount = parseInt(document.getElementById("sendAmount").value);

  if(amount < 1){
    return alert("Minimum send ₹1");
  }

  if(number == userPhone){
    return alert("Self transfer blocked");
  }

  const senderRef = ref(db,'users/'+userPhone);
  const receiverRef = ref(db,'users/'+number);

  let senderSnap = await get(senderRef);

  let balance = senderSnap.val()?.balance || 0;

  if(balance < amount){
    return alert("Insufficient balance");
  }

  await update(senderRef,{
    balance: balance - amount
  });

  let receiverSnap = await get(receiverRef);

  let receiverBalance = receiverSnap.val()?.balance || 0;

  await update(receiverRef,{
    balance: receiverBalance + amount
  });

  const txRef = push(ref(db,'transactions'));

  await set(txRef,{
    from:userPhone,
    to:number,
    amount:amount,
    type:"send",
    time:Date.now()
  });

  alert("Money Sent Successfully");
}

window.withdrawMoney = async function(){

  let upi = document.getElementById("upiId").value;
  let amount = parseInt(document.getElementById("withdrawAmount").value);

  if(amount < 20){
    return alert("Minimum withdrawal ₹20");
  }

  if(amount > 50000){
    return alert("Maximum withdrawal ₹50,000");
  }

  alert("Withdrawal Request Submitted");
}

window.addFund = async function(){

  let amount = parseInt(document.getElementById("fundAmount").value);

  if(amount < 10){
    return alert("Minimum Add Fund ₹10");
  }

  if(amount > 50000){
    return alert("Maximum Add Fund ₹50,000");
  }

  alert("Pay to Admin UPI ID");
}

window.createGiftCode = async function(){

  let amount = parseInt(document.getElementById("giftAmount").value);

  let code = "HYPER"+Math.floor(Math.random()*99999);

  await set(ref(db,'giftcodes/'+code),{
    amount:amount,
    claimed:false
  });

  alert("Gift Code Created: "+code);
}

window.claimGiftCode = async function(){

  let code = document.getElementById("claimGift").value;

  const snap = await get(ref(db,'giftcodes/'+code));

  if(!snap.exists()){
    return alert("Invalid Code");
  }

  let data = snap.val();

  if(data.claimed){
    return alert("Already Claimed");
  }

  const userRef = ref(db,'users/'+userPhone);

  let userSnap = await get(userRef);

  let balance = userSnap.val()?.balance || 0;

  await update(userRef,{
    balance:balance + data.amount
  });

  await update(ref(db,'giftcodes/'+code),{
    claimed:true
  });

  alert("Gift Claimed");
}

window.createLifafa = async function(){

  let amount = parseInt(document.getElementById("lifafaAmount").value);

  let users = parseInt(document.getElementById("lifafaUsers").value);

  let code = "LIFAFA"+Math.floor(Math.random()*99999);

  await set(ref(db,'lifafa/'+code),{
    amount:amount,
    totalUsers:users,
    claimedUsers:[]
  });

  alert("Lifafa Link Created");
}

const txRef = ref(db,'transactions');

onValue(txRef,(snap)=>{

  document.getElementById("history").innerHTML = "";

  snap.forEach((child)=>{

    let data = child.val();

    document.getElementById("history").innerHTML += `
      <div class="history-item">
        <h3>${data.type}</h3>
        <p>₹${data.amount}</p>

        <div class="receipt">
          Receipt
        </div>
      </div>
    `;
  })
});