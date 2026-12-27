try { const t = localStorage.getItem('treino/tema'); if (t) document.documentElement.dataset.theme = t; } catch (e) { /* sem registos */ }
