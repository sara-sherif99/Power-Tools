const executeBtn = document.getElementById('executeBtn');
const loaderOverlay = document.getElementById('loader-overlay');
const resultsection = document.getElementById('result-section');
const exportBtn = document.getElementById('exportBtn');

let fetchResult;

document.getElementById("back-btn").addEventListener('click', () => {
    window.location.href = '../../index.html';
});

executeBtn.addEventListener('click', async () => {
    const fetchXml = document.getElementById('fetch').value.trim();
    if (!fetchXml) {
        alert('Please enter a FetchXML query.');
        return;
    }

    loaderOverlay.style.display = 'flex';
    try {
        const res = await window.api.executeFetchXML(fetchXml);
        if (res.success) {
            if (res.result != null && res.result != "") {
                fetchResult = JSON.parse(res.result)?.Entities;
            }
            displayResults(fetchResult);
        } else {
            alert('Error: ' + res.message);
        }
    }
    catch (err) {
        console.error('Error executing fetch:', err);
        alert('Error: ' + err);
    } finally {
        loaderOverlay.style.display = 'none';
    }
});

exportBtn.addEventListener('click', async () => {
  if (!fetchResult || fetchResult.length === 0) {
    alert('No results to export!');
    return;
  }

  const formatted = fetchResult.map(row => {
    const record = {};
    row.Attributes.forEach(({ Key, Value }) => {
      if (typeof Value === 'object' && Value?.Value)
        record[Key] = Value.Value;
      else if (typeof Value === 'string' && Value.startsWith('/Date'))
        record[Key] = new Date(parseInt(Value.match(/\d+/)[0])).toLocaleString();
      else
        record[Key] = Value;
    });
    return record;
  });

  const res = await window.api.exportToExcel(formatted);
  if(res)
    showToaster(`File saved successfully: ${res}`, true);
  else
    showToaster(`Failed to export Excel`, false);

});

//#region Helper Functions
function displayResults(results) {
    const headerRow = document.getElementById('resultHeader');
    const body = document.getElementById('resultBody');
    headerRow.innerHTML = '';
    body.innerHTML = '';

    if (!results || results.length === 0) {
        body.innerHTML = 'No results found';
        return;
    }
    
    resultsection.style.display = 'block';
    exportBtn.style.display = 'inline-block';

    const keys = results[0].Attributes.map(item => item.Key);
    keys.forEach(key => {
        const th = document.createElement('th');
        th.textContent = key;
        headerRow.appendChild(th);
    });

    results.forEach(row => {
        const tr = document.createElement('tr');
        keys.forEach(key => {
            const td = document.createElement('td');
            td.textContent = getFormattedValue(row.Attributes.find(i => i.Key === key));
            tr.appendChild(td);
        });
        body.appendChild(tr);
    });
    const resultTitle = document.getElementById('resultTitle');
    resultTitle.innerText = `Results ${results.length}`;
}

function getFormattedValue(item) {
    const value = item?.Value;

    if (value == null)
        return '';

    if (typeof value === 'object' && value !== null) {
        return value.Value ?? JSON.stringify(value);
    }

    if (typeof value === 'string' && value.startsWith('/Date(')) {
        const match = /\/Date\((\d+)\)\//.exec(value);
        if (match) {
            const date = new Date(parseInt(match[1], 10));
            return date.toLocaleString();
        }
    }

    return value ?? '';
}

function showToaster(message, success) {
  const toast = document.createElement('div');
  toast.textContent = message;
  Object.assign(toast.style, {
    position: 'fixed',
    bottom: '20px',
    right: '20px',
    backgroundColor: success?'#4fc484ff':'#d96767ff',
    color: 'white',
    padding: '10px 16px',
    borderRadius: '8px',
    boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
    zIndex: 9999,
    transition: 'opacity 0.5s ease',
    opacity: '1',
  });
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 500);
  }, 3000);
}
//#endregion
