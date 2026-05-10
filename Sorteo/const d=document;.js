const d=document;

export default function draw(btn, selector){
    const getWinner = (selector) =>{
        const players = d.querySelectorAll(selector);
        const random = Math.floor(Math.random() * players.length);
        return players[random]?.textContent;
    }

        d.addEventListener("click",e =>{
            if(e.target.matches(btn)){
                let result = getWinner(selector);
                alert(result);
                console.log(result);
            }
        }); 
}
