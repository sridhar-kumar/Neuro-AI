/* CHAT */
const chat=document.getElementById("chat");
const chatBox=document.getElementById("chatBox");
const input=document.getElementById("userInput");

function toggleChat(){
  chat.classList.toggle("active");
}

function sendMessage(){
  const msg=input.value.trim();
  if(!msg) return;

  addMessage(msg,"user");
  input.value="";

  fetch("http://localhost:5005/webhooks/rest/webhook",{
    method:"POST",
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify({sender:"user",message:msg})
  })
  .then(res=>res.json())
  .then(data=>{
    if(!data.length){
      speak("No response");
      addMessage("No response","bot");
      return;
    }

    data.forEach(d=>{
      if(d.text){
        addMessage(d.text,"bot");
        speak(d.text);
      }
    });
  });
}

function addMessage(text,type){
  const div=document.createElement("div");
  div.className="message "+type;
  div.innerText=text;
  chatBox.appendChild(div);
}

/* VOICE */
function speak(text){
  const speech=new SpeechSynthesisUtterance(text);
  speech.rate=1;
  speech.pitch=1;
  speech.lang="en-US";
  speechSynthesis.speak(speech);
}

function startVoice(){
  const rec=new(window.SpeechRecognition||window.webkitSpeechRecognition)();
  rec.lang="en-US";
  rec.start();

  rec.onresult=(e)=>{
    input.value=e.results[0][0].transcript;
    sendMessage();
  };
}

/* 3D HOLOGRAM */
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(75,1,0.1,1000);
const renderer=new THREE.WebGLRenderer({alpha:true});
renderer.setSize(400,400);
document.getElementById("hologram").appendChild(renderer.domElement);

const geometry=new THREE.SphereGeometry(1,32,32);
const material=new THREE.MeshBasicMaterial({
  wireframe:true,
  color:0x00d4ff
});

const sphere=new THREE.Mesh(geometry,material);
scene.add(sphere);

camera.position.z=3;

function animate(){
  requestAnimationFrame(animate);
  sphere.rotation.x+=0.01;
  sphere.rotation.y+=0.01;
  renderer.render(scene,camera);
}
animate();