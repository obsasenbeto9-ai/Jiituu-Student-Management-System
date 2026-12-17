// Form helpers
const formJSON = f => Object.fromEntries(new FormData(f)), onForm = (id, fn) => {
    const f = $(id);
    if (f)
        f.onsubmit = async (e) => {
            e.preventDefault();
            try {
                await fn(formJSON(f));
            }
            catch (x) {
                alert(x.message);
            }
        };
};
