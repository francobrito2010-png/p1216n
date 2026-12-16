if (self !== top) { try { top.location = self.location.href } catch (e) { document.documentElement.style.display = 'none' } }
