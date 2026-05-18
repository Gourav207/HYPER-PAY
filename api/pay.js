const express = require("express");
const admin = require("firebase-admin");

const app = express();

const serviceAccount = require("./serviceAccountKey.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL:"https://testing-project-e64f2-default-rtdb.firebaseio.com"
});

const db = admin.database();

app.get("/pay", async(req,res)=>{

  let number = req.query.number;
  let amount = parseInt(req.query.amount);

  if(!number || !amount){
    return res.send("Missing Parameters");
  }

  const ref = db.ref("users/"+number);

  const snap = await ref.once("value");

  let balance = snap.val()?.balance || 0;

  await ref.update({
    balance: balance + amount
  });

  await db.ref("transactions").push({
    to:number,
    amount:amount,
    type:"api_credit",
    time:Date.now()
  });

  res.send("Payment Success");
});

app.listen(3000,()=>{
  console.log("API Running");
});