const express=require("express");
const fs=require("fs");
const app=express();

app.use(express.json());
app.use(express.static("."));

/* ensure files */

if(!fs.existsSync("quiz.json"))
fs.writeFileSync("quiz.json",JSON.stringify({questions:[],start:null,end:null,quizId:null},null,2));

if(!fs.existsSync("results.json"))
fs.writeFileSync("results.json","[]");

if(!fs.existsSync("default.json"))
fs.writeFileSync("default.json",JSON.stringify({
questions:[
{question:"Default Quiz: 2+2=?",choices:["3","4","5"],correct:1}
]
},null,2));


/* GET QUIZ */
app.get("/quiz",(req,res)=>{

const quiz=JSON.parse(fs.readFileSync("quiz.json"));
const now=Date.now();

if(quiz.questions.length){

if(quiz.start && now < quiz.start)
return res.json({status:"notstarted",start:quiz.start});

if(quiz.end && now > quiz.end)
return res.json({status:"ended"});

return res.json({status:"live",data:quiz});
}

/* fallback default */
const def=JSON.parse(fs.readFileSync("default.json"));
res.json({status:"default",data:def});

});


/* PUBLISH QUIZ */
app.post("/publish",(req,res)=>{

const quiz=req.body;
quiz.quizId=Date.now();

fs.writeFileSync("quiz.json",JSON.stringify(quiz,null,2));
res.send("Published");
});


/* SAVE RESULT */
app.post("/save",(req,res)=>{
let arr=JSON.parse(fs.readFileSync("results.json"));
arr.push(req.body);
fs.writeFileSync("results.json",JSON.stringify(arr,null,2));
res.send("Saved");
});


/* LEADERBOARD (CURRENT QUIZ ONLY) */
app.get("/board",(req,res)=>{

let arr=JSON.parse(fs.readFileSync("results.json"));
let quiz=JSON.parse(fs.readFileSync("quiz.json"));

arr = arr.filter(r=>r.quizId===quiz.quizId);

arr.sort((a,b)=>{
if(b.score===a.score) return a.time-b.time;
return b.score-a.score;
});

res.json(arr);
});

app.listen(3000,()=>console.log("Server running http://localhost:3000"));
