// add the stylesheet only after the background has started – what a cold cache does in some browsers
setTimeout(() => { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "../src/stipple.css"; document.head.append(l); }, 600);
