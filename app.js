const express=require('express');
const router=require('./Router/index');

const jwt=require('jsonwebtoken');
const expressjwt=require('express-jwt');

const app=express();
app.use(express.json());
app.use(express.urlencoded({extended:true}));

app.use('/api',router);



app.listen(90,()=>{
   console.log("http://localhost:90");
});