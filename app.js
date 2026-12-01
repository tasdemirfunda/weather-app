const form= document.getElementById('arama-formu');
const input = document.getElementById('sehir-input');
const mesaj = document.getElementById('mesaj');
const sonuc = document.getElementById('sonuc');
const hizliSehir = document.getElementById('hizli-sehirler');
const sonSehirler = document.getElementById('son-sehirler');

let sonArananSehirler = [];

form.addEventListener("reset",function(){
    const aktifButon=hizliSehir.querySelector(".active");
    if(aktifButon){
        aktifButon.classList.remove("active");
    }
    sonuc.hidden=true;
    mesaj.textContent = "Şehir adı temizlendi. Lütfen yeni bir şehir adı girin.";
    input.focus();
});

form.addEventListener("submit", async function(event){
    event.preventDefault();
    //form sayfayı yenilemesin diye preventDefault() kullanılır
    //JavaScript'te bir olay (event) gerçekleştiğinde tarayıcının 
    //o olay için hazırladığı varsayılan (default) eylemi iptal etmek 
    //için kullanılan bir yöntemdir
    const sehir = input.value.trim();
    //trim kelimenin başında ve sonundaki boşlukları siler
    if(!sehir){
        mesaj.textContent = "Lütfen bir şehir adı girin.";
        return;
    }
    mesaj.textContent ="Şehir aranıyor";
    sonuc.hidden = true;

 
    const veri=await sehirSicakligiGetir(sehir);
    if(!veri || veri.sicaklik===null || veri.sicaklik===undefined){
       mesaj.textContent = "Şehir bulunamadı veya sıcaklık alınamadı.";
       return;
    }
    mesaj.textContent = "";
    sonuc.textContent=`${veri.sehir}  : ${veri.sicaklik}C`;
    sonuc.hidden=false;

    sonSehirEkle(veri.sehir);
    sehirleriGoster();
    
});

async function sehirBul(sehir){
    const url=
    "https://geocoding-api.open-meteo.com/v1/search?name="+
    encodeURIComponent(sehir)+
    "&count=1&language=tr&format=json";  

const cevap = await fetch(url);
if(!cevap.ok){
    return null;
}
const veri = await cevap.json();

if(!veri.results || veri.results.length===0){
    return null;
}

   return veri.results[0];
}

async function havaGetir(latitude,longitude){
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&hourly=temperature_2m&current=temperature_2m`;
    const cevap = await fetch(url);

    if(!cevap.ok){
        return null;
    }

    const veri = await cevap.json();
    return veri.current ? veri.current.temperature_2m:null;
}

async function sehirSicakligiGetir(sehir){
    const konum = await sehirBul(sehir);
    if(!konum){
        return null;
    }
    const sicaklik= await havaGetir(konum.latitude, konum.longitude);
    return {
        sehir: konum.name,
        ulke: konum.country,
        sicaklik,
    };
}


hizliSehir.addEventListener("click",function(event){
    if(event.target.tagName === "BUTTON"){
        const oncekiAktifButon=hizliSehir.querySelector(".active");
        if(oncekiAktifButon){
            oncekiAktifButon.classList.remove("active");
        }
        event.target.classList.add("active");

        const sehir=event.target.textContent.trim();

        input.value=sehir;
        form.requestSubmit();
    }


});

sonSehirler.addEventListener("click",function(event){
    if(event.target.tagName !== "BUTTON"){
        return;
    }
    input.value = event.target.textContent.trim();
    form.requestSubmit();
});

function sonSehirEkle(sehir){
    sonArananSehirler = sonArananSehirler.filter(function(kayit) {
        return kayit.toLocaleLowerCase("tr") !== sehir.toLocaleLowerCase("tr");
    });

    sonArananSehirler.unshift(sehir);
    if(sonArananSehirler.length > 10){
        sonArananSehirler.pop();
    }
}

function sehirleriGoster(){
    sonSehirler.innerHTML="";

    sonArananSehirler.forEach(function(sehir){
        const li= document.createElement("li");
        const buton=document.createElement("button");

        buton.type="button";
        buton.textContent=sehir;

        li.appendChild(buton);
        sonSehirler.appendChild(li);
    
    });
}
