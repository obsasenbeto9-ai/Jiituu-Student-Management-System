// Sign-in state, and the registries each page file fills in (views = HTML, bind = events)
let token = sessionStorage.token, me = JSON.parse(sessionStorage.me || 'null');

const views = {}; // page name -> function that returns the page HTML
const bind = {}; // page name -> function that connects its buttons and forms
