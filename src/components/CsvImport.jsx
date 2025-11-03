// src/components/CsvImport.jsx
import React, { useState, useMemo } from 'react';
import './CsvImport.css';

const CsvImport = ({ onCentraleSelect, onClose }) => {
  const [csvData, setCsvData] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Parsing CSV con punto e virgola - VERSIONE CORRETTA per 178 centrali
  const parseCSV = (text) => {
    const lines = text.split('\n');
    console.log('🔍 === ANALISI COMPLETA CSV ===');
    console.log('📄 Righe totali nel file:', lines.length);

    const headers = lines[0].split(';').map((header) => header.trim());
    console.log('📋 Header (primi 5 campi):', headers.slice(0, 5));

    const results = [];
    let righeScartate = 0;
    let righeValide = 0;

    console.log('🔎 ANALISI RIGHE DETTAGLIATA:');

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      const lineNumber = i + 1;

      // DEBUG: stampa alcune righe campione
      if (i <= 3 || i >= lines.length - 3 || i % 50 === 0) {
        console.log(
          `📝 Riga ${lineNumber}: "${line.substring(0, 80)}${
            line.length > 80 ? '...' : ''
          }"`
        );
      }

      // FILTRO RIGOROSO - scarta righe vuote
      if (
        !line ||
        line === ';' ||
        line === ';;' ||
        line.replace(/;/g, '').trim() === ''
      ) {
        righeScartate++;
        continue;
      }

      const values = line.split(';').map((value) => value.trim());
      const nomeCentrale = values[0] || '';

      // FILTRO PER ESCLUDERE RIGHE NON VALIDE
      const shouldSkip =
        !nomeCentrale ||
        nomeCentrale.length < 2 ||
        // Scarta valori numerici (come "1.168,37", "431,47")
        /^\d+[.,]\d+$/.test(nomeCentrale.replace(/[€\s]/g, '')) ||
        // Scarta codici (come "0141-25", "FI244226.014.004")
        /^[A-Z]*\d+[-.]\d+/.test(nomeCentrale) ||
        // Scarta header o valori problematici
        nomeCentrale === 'identificazione.nomeCentrale' ||
        nomeCentrale === 'N/D' ||
        nomeCentrale === 'NULL' ||
        nomeCentrale === 'null' ||
        nomeCentrale === ' ' ||
        nomeCentrale.includes('identificazione.');

      if (shouldSkip) {
        if (i <= 10 || i >= lines.length - 10) {
          console.log(`❌ SCARTATA riga ${lineNumber}: "${nomeCentrale}"`);
        }
        righeScartate++;
        continue;
      }

      // CRITERIO DI ACCETTAZIONE AMPLIATO per tutte le 178 centrali
      const isCentraleValida =
        (nomeCentrale.includes('PNRR') ||
          nomeCentrale.includes('PNNR') ||
          nomeCentrale.includes('Backbone') ||
          nomeCentrale.includes('CAGLIARI') ||
          nomeCentrale.includes('SASSARI') ||
          nomeCentrale.includes('NUORO') ||
          nomeCentrale.includes('ORISTANO') ||
          nomeCentrale.includes('ALGHERO') ||
          nomeCentrale.includes('ARZACHENA') ||
          nomeCentrale.includes('BOSA') ||
          nomeCentrale.includes('CARBONIA') ||
          nomeCentrale.includes('DONORI') ||
          nomeCentrale.includes('MONASTIR') ||
          nomeCentrale.includes('MURAVERA') ||
          nomeCentrale.includes('VILLASOR')) &&
        !nomeCentrale.match(/^\d/) && // non inizia con numero
        !nomeCentrale.includes('€') && // non contiene simbolo euro
        nomeCentrale.length > 3 && // RIDOTTO da 5 a 3 caratteri
        values.length >= 3; // RIDOTTO da 5 a 3 campi minimi

      if (!isCentraleValida) {
        if (i <= 10 || i >= lines.length - 10) {
          console.log(
            `⚠️  SCARTATA riga ${lineNumber}: "${nomeCentrale}" - campi: ${values.length}`
          );
        }
        righeScartate++;
        continue;
      }

      const row = {};
      headers.forEach((header, index) => {
        row[header] = values[index] || '';
      });

      results.push(row);
      righeValide++;

      if (righeValide <= 5 || i >= lines.length - 5) {
        console.log(
          `✅ ACCETTATA riga ${lineNumber}: "${nomeCentrale}" - campi: ${values.length}`
        );
      }
    }

    console.log('📊 === RISULTATI FINALI ===');
    console.log('- Righe totali file:', lines.length);
    console.log('- Header (riga 1):', 1);
    console.log('- Righe dati da analizzare:', lines.length - 1);
    console.log('- Centrali valide trovate:', results.length);
    console.log('- Righe scartate:', righeScartate);
    console.log(
      '- Somma verifica:',
      results.length + righeScartate,
      '=',
      lines.length - 1
    );

    // Analisi delle centrali trovate
    if (results.length > 0) {
      console.log('📈 ELENCO COMPLETO CENTRALI:');
      results.forEach((centrale, idx) => {
        const nome = centrale['identificazione.nomeCentrale'] || 'N/D';
        const programma = centrale['identificazione.programmaLavori'] || 'N/D';
        console.log(`   ${idx + 1}. ${nome} - ${programma}`);
      });

      // Controlla se abbiamo centrali Backbone
      const centraliBackbone = results.filter((centrale) =>
        centrale['identificazione.nomeCentrale']?.includes('Backbone')
      );
      console.log(`🔍 Centrali Backbone trovate: ${centraliBackbone.length}`);
      centraliBackbone.forEach((centrale, idx) => {
        console.log(
          `   ${idx + 1}. ${centrale['identificazione.nomeCentrale']}`
        );
      });

      // Controlla se abbiamo CAGLIARI CEP
      const cagliariCEP = results.filter((centrale) =>
        centrale['identificazione.nomeCentrale']?.includes('CAGLIARI CEP')
      );
      console.log(`🔍 Centrali CAGLIARI CEP trovate: ${cagliariCEP.length}`);
      cagliariCEP.forEach((centrale, idx) => {
        console.log(
          `   ${idx + 1}. ${centrale['identificazione.nomeCentrale']}`
        );
      });

      // Verifica se abbiamo 178 centrali
      if (results.length === 178) {
        console.log('🎯 PERFETTO! Trovate esattamente 178 centrali!');
      } else {
        console.log(
          `⚠️  ATTENZIONE: Trovate ${results.length} centrali invece di 178`
        );
      }
    }

    return results;
  };

  // Carica il file CSV - VERSIONE CORRETTA
  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setIsLoading(true);
    console.clear(); // Pulisce la console per debug pulito
    console.log('🚀 INIZIO CARICAMENTO CSV...');

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target.result;
        console.log('=== INIZIO ANALISI CSV ===');
        console.log('📏 Lunghezza file:', text.length, 'caratteri');
        console.log('📄 Nome file:', file.name);

        // Controllo rapido delle righe
        const allLines = text.split('\n');
        console.log('📈 Numero righe grezzo:', allLines.length);
        console.log(
          '📋 Prima riga (header):',
          allLines[0]?.substring(0, 100) + '...'
        );
        console.log('📋 Seconda riga:', allLines[1]?.substring(0, 100) + '...');
        console.log(
          '📋 Ultima riga:',
          allLines[allLines.length - 1]?.substring(0, 100) + '...'
        );

        const data = parseCSV(text);
        console.log('🎉 CSV PROCESSATO COMPLETAMENTE');
        console.log('✅ Centrali valide trovate:', data.length);

        setCsvData(data);
        setIsLoading(false);

        // Alert informativo dettagliato
        if (data.length > 0) {
          setTimeout(() => {
            const righeTotali = allLines.length;
            const righeScartate = righeTotali - 1 - data.length;
            const centraliBackbone = data.filter((centrale) =>
              centrale['identificazione.nomeCentrale']?.includes('Backbone')
            ).length;
            const cagliariCEP = data.filter((centrale) =>
              centrale['identificazione.nomeCentrale']?.includes('CAGLIARI CEP')
            ).length;

            if (data.length === 178) {
              alert(
                `✅ CSV ANALIZZATO PERFETTAMENTE!\n\n📊 STATISTICHE CORRETTE:\n• Righe totali nel file: ${righeTotali}\n• Centrali valide trovate: ${
                  data.length
                } ✅\n• Righe scartate: ${righeScartate}\n• Centrali Backbone: ${centraliBackbone}\n• CAGLIARI CEP: ${cagliariCEP}\n\n🎯 OTTENUTE LE 178 CENTRALI PNRR!\n\n🏭 PRIMA: ${
                  data[0]['identificazione.nomeCentrale']
                }\n🏭 ULTIMA: ${
                  data[data.length - 1]['identificazione.nomeCentrale']
                }`
              );
            } else {
              alert(
                `📊 STATISTICHE AGGIORNATE:\n• Righe totali nel file: ${righeTotali}\n• Centrali valide trovate: ${data.length}\n• Righe scartate: ${righeScartate}\n• Centrali Backbone: ${centraliBackbone}\n• CAGLIARI CEP: ${cagliariCEP}\n\n🔍 Controlla la console per l'elenco completo delle centrali trovate.`
              );
            }
          }, 1000);
        }
      } catch (error) {
        console.error('❌ Errore caricamento CSV:', error);
        alert('❌ Errore nel caricamento del CSV: ' + error.message);
        setIsLoading(false);
      }
    };

    reader.onerror = () => {
      console.error('❌ Errore lettura file');
      alert('❌ Errore nella lettura del file');
      setIsLoading(false);
    };

    reader.readAsText(file);
  };

  // Filtra le centrali per nome
  const searchResults = useMemo(() => {
    if (!searchTerm || !csvData.length) return [];

    return csvData.filter((centrale) => {
      const nomeCentrale = centrale['identificazione.nomeCentrale'] || '';
      return nomeCentrale.toLowerCase().includes(searchTerm.toLowerCase());
    });
  }, [searchTerm, csvData]);

  // Gestisce selezione centrale
  const handleSelectCentrale = (centrale) => {
    console.log('📋 Centrale selezionata RAW (dal CSV):', centrale);

    const datiConvertiti = convertiAJsonModello(centrale);
    console.log('🔄 Centrale convertita (per React):', datiConvertiti);
    console.log(
      '🏭 Nome centrale:',
      datiConvertiti.identificazione.nomeCentrale
    );
    console.log('💰 Budget iniziale:', datiConvertiti.budget.budgetIniziale);
    console.log('📍 Indirizzo:', datiConvertiti.identificazione.indirizzo);
    console.log(
      '🔌 Collegamenti CC/CA presenti:',
      !!datiConvertiti.collegamenti_cc_ca
    );
    console.log(
      '🔌 Collegamenti CDZ presenti:',
      !!datiConvertiti.collegamenti_cdz
    );

    onCentraleSelect(datiConvertiti);
    onClose();
  };

  return (
    <div className="csv-import-overlay">
      <div className="csv-import-modal">
        <h3>📁 Importa da CSV</h3>

        {/* Pulsante chiudi */}
        <button className="close-btn" onClick={onClose}>
          ×
        </button>

        {/* Upload CSV */}
        <div className="upload-section">
          <label>1. Carica il file CSV:</label>
          <input
            type="file"
            accept=".csv"
            onChange={handleFileUpload}
            disabled={isLoading}
          />
          {isLoading && (
            <p>🔄 Caricamento in corso... (controlla la console F12)</p>
          )}
          {csvData.length > 0 && (
            <p className="success-msg">
              ✅ CSV caricato: {csvData.length} centrali
              {csvData.length === 178 && ' 🎯 (178 corretti!)'}
              {csvData.length !== 178 && ` ⚠️ (dovrebbero essere 178)`}
            </p>
          )}
        </div>

        {/* Ricerca */}
        <div className="search-section">
          <label>2. Cerca centrale:</label>
          <input
            type="text"
            placeholder="Inserisci nome centrale (es: CAGLIARI CEP)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            disabled={csvData.length === 0}
          />
        </div>

        {/* Risultati */}
        {searchResults.length > 0 && (
          <div className="results-section">
            <h4>Risultati ({searchResults.length})</h4>
            <div className="results-list">
              {searchResults.slice(0, 10).map((centrale, index) => (
                <div
                  key={index}
                  className="result-item"
                  onClick={() => handleSelectCentrale(centrale)}
                >
                  <strong>{centrale['identificazione.nomeCentrale']}</strong>
                  <span>
                    {centrale['identificazione.programmaLavori']} -{' '}
                    {centrale['identificazione.annoProgramma']}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {searchTerm && searchResults.length === 0 && csvData.length > 0 && (
          <p className="no-results">
            Nessuna centrale trovata per "{searchTerm}"
            <br />
            <small>Prova con: CAGLIARI CEP, ALGHERO, ARZACHENA</small>
          </p>
        )}
      </div>
    </div>
  );
};

// Funzione di conversione CSV -> Form Model COMPLETA
const convertiAJsonModello = (csvRow) => {
  return {
    // Identificazione Centrale
    identificazione: {
      nomeCentrale: csvRow['identificazione.nomeCentrale'] || '',
      tipoLocale: csvRow['identificazione.tipoLocale'] || '',
      indirizzo: csvRow['identificazione.indirizzo'] || '',
      coordinate: csvRow['identificazione.coordinate'] || '',
      programmaLavori: csvRow['identificazione.programmaLavori'] || '',
      annoProgramma: csvRow['identificazione.annoProgramma'] || '',
      arcoRete: csvRow['identificazione.arcoRete'] || '',
      progressivoSDF: csvRow['identificazione.progressivoSDF'] || '',
    },

    // Budget e Costi
    budget: {
      costiCCCA: csvRow['budget.costiCCCA'] || '',
      costiCDZ: csvRow['budget.costiCDZ'] || '',
      costiStazioneEnergia: csvRow['budget.costiStazioneEnergia'] || '',
      costiCondizionatori: csvRow['budget.costiCondizionatori'] || '',
      costiBatterie: csvRow['budget.costiBatterie'] || '',
      costiAltro: csvRow['budget.costiAltro'] || '',
      budgetIniziale: csvRow['budget.budgetIniziale'] || '',
      nuovoBudget: csvRow['budget.nuovoBudget'] || '',
      deltaBudget: csvRow['budget.deltaBudget'] || '',
      dataApprovazioneSDF: csvRow['budget.dataApprovazioneSDF'] || '',
      dataRilascioFinanziamento:
        csvRow['budget.dataRilascioFinanziamento'] || '',
      progressivoCAI: csvRow['budget.progressivoCAI'] || '',
      dataInvioPDB: csvRow['budget.dataInvioPDB'] || '',
      progressivoPDB: csvRow['budget.progressivoPDB'] || '',
    },

    // Analisi
    analisi: {
      tipologiaRichiesta: csvRow['analisi.tipologiaRichiesta'] || '',
      potenzaRichiesta: csvRow['analisi.potenzaRichiesta'] || '',
      potenzaDisponibile: csvRow['analisi.potenzaDisponibile'] || '',
      modalitaIncremento: csvRow['analisi.modalitaIncremento'] || '',
      disponibilitaProvvisorio:
        csvRow['analisi.disponibilitaProvvisorio'] || 'NO',
      dataDisponibilitaProvvisorio:
        csvRow['analisi.dataDisponibilitaProvvisorio'] || '',
      kwDisponibili: csvRow['analisi.kwDisponibili'] || '',
      note: csvRow['analisi.note'] || '',
    },

    // Tempistiche
    tempistiche: {
      invioProgettoPreliminareCCCA:
        csvRow['tempistiche.invioProgettoPreliminareCCCA'] || '',
      invioProgettoPreliminareCDZ:
        csvRow['tempistiche.invioProgettoPreliminareCDZ'] || '',
      previstaConsegnaPreventivoCCCA:
        csvRow['tempistiche.previstaConsegnaPreventivoCCCA'] || '',
      previstaConsegnaPreventivoCDZ:
        csvRow['tempistiche.previstaConsegnaPreventivoCDZ'] || '',
      consegnaPreventivoCCCA:
        csvRow['tempistiche.consegnaPreventivoCCCA'] || '',
      consegnaPreventivoCDZ: csvRow['tempistiche.consegnaPreventivoCDZ'] || '',
      previstoInizioLavoriCCCA:
        csvRow['tempistiche.previstoInizioLavoriCCCA'] || '',
      previstoInizioLavoriCDZ:
        csvRow['tempistiche.previstoInizioLavoriCDZ'] || '',
      cilCCCA: csvRow['tempistiche.cilCCCA'] || '',
      cilCDZ: csvRow['tempistiche.cilCDZ'] || '',
      previstaFineLavoriCCCA:
        csvRow['tempistiche.previstaFineLavoriCCCA'] || '',
      previstaFineLavoriCDZ: csvRow['tempistiche.previstaFineLavoriCDZ'] || '',
      fineLavoriCCCA: csvRow['tempistiche.fineLavoriCCCA'] || '',
      fineLavoriCDZ: csvRow['tempistiche.fineLavoriCDZ'] || '',
      previstaConsegnaConsuntivoCCCA:
        csvRow['tempistiche.previstaConsegnaConsuntivoCCCA'] || '',
      previstaConsegnaConsuntivoCDZ:
        csvRow['tempistiche.previstaConsegnaConsuntivoCDZ'] || '',
      consegnaConsuntivoCCCA:
        csvRow['tempistiche.consegnaConsuntivoCCCA'] || '',
      consegnaConsuntivoCDZ: csvRow['tempistiche.consegnaConsuntivoCDZ'] || '',
      previstaCollaudoStazioneEnergia:
        csvRow['tempistiche.previstaCollaudoStazioneEnergia'] || '',
      collaudoStazioneEnergia:
        csvRow['tempistiche.collaudoStazioneEnergia'] || '',
      previstoInizioInstallazioneBatterie:
        csvRow['tempistiche.previstoInizioInstallazioneBatterie'] || '',
      cilNuoveBatterie: csvRow['tempistiche.cilNuoveBatterie'] || '',
      fineLavoriNuoveBatterie:
        csvRow['tempistiche.fineLavoriNuoveBatterie'] || '',
      ritiroVecchieBatterie: csvRow['tempistiche.ritiroVecchieBatterie'] || '',
      previstaConsegnaCondizionatori:
        csvRow['tempistiche.previstaConsegnaCondizionatori'] || '',
      consegnaCondizionatori:
        csvRow['tempistiche.consegnaCondizionatori'] || '',
      previstoCollaudoCondizionatori:
        csvRow['tempistiche.previstoCollaudoCondizionatori'] || '',
      collaudoCondizionatori:
        csvRow['tempistiche.collaudoCondizionatori'] || '',
      chiusuraAttivita: csvRow['tempistiche.chiusuraAttivita'] || '',
    },

    // COLLEGAMENTI CC/CA
    collegamenti_cc_ca: {
      doc: {
        nomeDitta: csvRow['collegamenti_cc_ca.doc.nomeDitta'] || '',
        progPreventivo: csvRow['collegamenti_cc_ca.doc.progPreventivo'] || '',
        progConsuntivo: csvRow['collegamenti_cc_ca.doc.progConsuntivo'] || '',
        prevConsegnaRelazione:
          csvRow['collegamenti_cc_ca.doc.prevConsegnaRelazione'] || '',
        consegnaRelazionePreliminare:
          csvRow['collegamenti_cc_ca.doc.consegnaRelazionePreliminare'] || '',
        relazioneMassima:
          csvRow['collegamenti_cc_ca.doc.relazioneMassima'] || '',
        prestazioneFino30k:
          csvRow['collegamenti_cc_ca.doc.prestazioneFino30k'] || '',
        statoFino30k: csvRow['collegamenti_cc_ca.doc.statoFino30k'] || '',
        prestazioneOltre30k:
          csvRow['collegamenti_cc_ca.doc.prestazioneOltre30k'] || '',
        statoOltre30k: csvRow['collegamenti_cc_ca.doc.statoOltre30k'] || '',
        dataConformita: csvRow['collegamenti_cc_ca.doc.dataConformita'] || '',
      },
      proc: {
        progPDB: csvRow['collegamenti_cc_ca.proc.progPDB'] || '',
        importoPreventivo:
          csvRow['collegamenti_cc_ca.proc.importoPreventivo'] || '',
        progNetwork: csvRow['collegamenti_cc_ca.proc.progNetwork'] || '',
        contrattoSAP: csvRow['collegamenti_cc_ca.proc.contrattoSAP'] || '',
        fornitoreMerci: csvRow['collegamenti_cc_ca.proc.fornitoreMerci'] || '',
        progRDA: csvRow['collegamenti_cc_ca.proc.progRDA'] || '',
        importoRDA: csvRow['collegamenti_cc_ca.proc.importoRDA'] || '',
        progODA: csvRow['collegamenti_cc_ca.proc.progODA'] || '',
        dataEmissioneODA:
          csvRow['collegamenti_cc_ca.proc.dataEmissioneODA'] || '',
        progCUIPaziale: csvRow['collegamenti_cc_ca.proc.progCUIPaziale'] || '',
        dataCUIPaziale: csvRow['collegamenti_cc_ca.proc.dataCUIPaziale'] || '',
        importoCUIPaziale:
          csvRow['collegamenti_cc_ca.proc.importoCUIPaziale'] || '',
        importoConsuntivo:
          csvRow['collegamenti_cc_ca.proc.importoConsuntivo'] || '',
        deltaPreventivoConsuntivo:
          csvRow['collegamenti_cc_ca.proc.deltaPreventivoConsuntivo'] || '',
        progCUISaldo: csvRow['collegamenti_cc_ca.proc.progCUISaldo'] || '',
        dataCUISaldo: csvRow['collegamenti_cc_ca.proc.dataCUISaldo'] || '',
        importoCUISaldo:
          csvRow['collegamenti_cc_ca.proc.importoCUISaldo'] || '',
        progCUITotale: csvRow['collegamenti_cc_ca.proc.progCUITotale'] || '',
        dataCUITotale: csvRow['collegamenti_cc_ca.proc.dataCUITotale'] || '',
        importoCUITotale:
          csvRow['collegamenti_cc_ca.proc.importoCUITotale'] || '',
        deltaCUIPazialeSaldo:
          csvRow['collegamenti_cc_ca.proc.deltaCUIPazialeSaldo'] || '',
        dataAvvisoParziale:
          csvRow['collegamenti_cc_ca.proc.dataAvvisoParziale'] || '',
        dataAvvisoSaldo:
          csvRow['collegamenti_cc_ca.proc.dataAvvisoSaldo'] || '',
        dataAvvisoTotale:
          csvRow['collegamenti_cc_ca.proc.dataAvvisoTotale'] || '',
        progAvvisoParziale:
          csvRow['collegamenti_cc_ca.proc.progAvvisoParziale'] || '',
        progAvvisoSaldo:
          csvRow['collegamenti_cc_ca.proc.progAvvisoSaldo'] || '',
        progAvvisoTotale:
          csvRow['collegamenti_cc_ca.proc.progAvvisoTotale'] || '',
      },
    },

    // COLLEGAMENTI CDZ
    collegamenti_cdz: {
      doc: {
        nomeDitta: csvRow['collegamenti_cdz.doc.nomeDitta'] || '',
        progPreventivo: csvRow['collegamenti_cdz.doc.progPreventivo'] || '',
        progConsuntivo: csvRow['collegamenti_cdz.doc.progConsuntivo'] || '',
        prevConsegnaRelazione:
          csvRow['collegamenti_cdz.doc.prevConsegnaRelazione'] || '',
        consegnaRelazionePreliminare:
          csvRow['collegamenti_cdz.doc.consegnaRelazionePreliminare'] || '',
        relazioneMassima: csvRow['collegamenti_cdz.doc.relazioneMassima'] || '',
        prestazioneFino30k:
          csvRow['collegamenti_cdz.doc.prestazioneFino30k'] || '',
        statoFino30k: csvRow['collegamenti_cdz.doc.statoFino30k'] || '',
        prestazioneOltre30k:
          csvRow['collegamenti_cdz.doc.prestazioneOltre30k'] || '',
        statoOltre30k: csvRow['collegamenti_cdz.doc.statoOltre30k'] || '',
        dataConformita: csvRow['collegamenti_cdz.doc.dataConformita'] || '',
      },
      proc: {
        progPDB: csvRow['collegamenti_cdz.proc.progPDB'] || '',
        importoPreventivo:
          csvRow['collegamenti_cdz.proc.importoPreventivo'] || '',
        progNetwork: csvRow['collegamenti_cdz.proc.progNetwork'] || '',
        contrattoSAP: csvRow['collegamenti_cdz.proc.contrattoSAP'] || '',
        fornitoreMerci: csvRow['collegamenti_cdz.proc.fornitoreMerci'] || '',
        progRDA: csvRow['collegamenti_cdz.proc.progRDA'] || '',
        importoRDA: csvRow['collegamenti_cdz.proc.importoRDA'] || '',
        progODA: csvRow['collegamenti_cdz.proc.progODA'] || '',
        dataEmissioneODA:
          csvRow['collegamenti_cdz.proc.dataEmissioneODA'] || '',
        progCUIPaziale: csvRow['collegamenti_cdz.proc.progCUIPaziale'] || '',
        dataCUIPaziale: csvRow['collegamenti_cdz.proc.dataCUIPaziale'] || '',
        importoCUIPaziale:
          csvRow['collegamenti_cdz.proc.importoCUIPaziale'] || '',
        importoConsuntivo:
          csvRow['collegamenti_cdz.proc.importoConsuntivo'] || '',
        deltaPreventivoConsuntivo:
          csvRow['collegamenti_cdz.proc.deltaPreventivoConsuntivo'] || '',
        progCUISaldo: csvRow['collegamenti_cdz.proc.progCUISaldo'] || '',
        dataCUISaldo: csvRow['collegamenti_cdz.proc.dataCUISaldo'] || '',
        importoCUISaldo: csvRow['collegamenti_cdz.proc.importoCUISaldo'] || '',
        progCUITotale: csvRow['collegamenti_cdz.proc.progCUITotale'] || '',
        dataCUITotale: csvRow['collegamenti_cdz.proc.dataCUITotale'] || '',
        importoCUITotale:
          csvRow['collegamenti_cdz.proc.importoCUITotale'] || '',
        deltaCUIPazialeSaldo:
          csvRow['collegamenti_cdz.proc.deltaCUIPazialeSaldo'] || '',
        dataAvvisoParziale:
          csvRow['collegamenti_cdz.proc.dataAvvisoParziale'] || '',
        dataAvvisoSaldo: csvRow['collegamenti_cdz.proc.dataAvvisoSaldo'] || '',
        dataAvvisoTotale:
          csvRow['collegamenti_cdz.proc.dataAvvisoTotale'] || '',
        progAvvisoParziale:
          csvRow['collegamenti_cdz.proc.progAvvisoParziale'] || '',
        progAvvisoSaldo: csvRow['collegamenti_cdz.proc.progAvvisoSaldo'] || '',
        progAvvisoTotale:
          csvRow['collegamenti_cdz.proc.progAvvisoTotale'] || '',
      },
    },

    // Stazione Energia
    stazione_energia: {
      esistente: {
        costruttore: csvRow['stazione_energia.esistente.costruttore'] || '',
        tipo: csvRow['stazione_energia.esistente.tipo'] || '',
        tagliaQD: csvRow['stazione_energia.esistente.tagliaQD'] || '',
        numRaddrizzatori:
          csvRow['stazione_energia.esistente.numRaddrizzatori'] || '',
        tagliaRaddrizzatori:
          csvRow['stazione_energia.esistente.tagliaRaddrizzatori'] || '',
        assorbimento: csvRow['stazione_energia.esistente.assorbimento'] || '',
        annoInstallazione:
          csvRow['stazione_energia.esistente.annoInstallazione'] || '',
        situazioneRaddrizzatori:
          csvRow['stazione_energia.esistente.situazioneRaddrizzatori'] || '',
      },
      nuova: {
        fornitore: csvRow['stazione_energia.nuova.fornitore'] || '',
        tipo: csvRow['stazione_energia.nuova.tipo'] || '',
        tagliaQD: csvRow['stazione_energia.nuova.tagliaQD'] || '',
        numRaddrizzatori:
          csvRow['stazione_energia.nuova.numRaddrizzatori'] || '',
        tagliaRaddrizzatori:
          csvRow['stazione_energia.nuova.tagliaRaddrizzatori'] || '',
      },
      proc: {
        progPDB: csvRow['stazione_energia.proc.progPDB'] || '',
        progNetwork: csvRow['stazione_energia.proc.progNetwork'] || '',
        contrattoSAP: csvRow['stazione_energia.proc.contrattoSAP'] || '',
        fornitoreMerci: csvRow['stazione_energia.proc.fornitoreMerci'] || '',
        progRDA: csvRow['stazione_energia.proc.progRDA'] || '',
        importoRDA: csvRow['stazione_energia.proc.importoRDA'] || '',
        progODA: csvRow['stazione_energia.proc.progODA'] || '',
        dataEmissioneODA:
          csvRow['stazione_energia.proc.dataEmissioneODA'] || '',
        progCUIPaziale: csvRow['stazione_energia.proc.progCUIPaziale'] || '',
        dataCUIPaziale: csvRow['stazione_energia.proc.dataCUIPaziale'] || '',
        importoCUIPaziale:
          csvRow['stazione_energia.proc.importoCUIPaziale'] || '',
        progCUISaldo: csvRow['stazione_energia.proc.progCUISaldo'] || '',
        dataCUISaldo: csvRow['stazione_energia.proc.dataCUISaldo'] || '',
        importoCUISaldo: csvRow['stazione_energia.proc.importoCUISaldo'] || '',
        progCUITotale: csvRow['stazione_energia.proc.progCUITotale'] || '',
        dataCUITotale: csvRow['stazione_energia.proc.dataCUITotale'] || '',
        importoCUITotale:
          csvRow['stazione_energia.proc.importoCUITotale'] || '',
        deltaCUIPazialeSaldo:
          csvRow['stazione_energia.proc.deltaCUIPazialeSaldo'] || '',
        dataAvvisoParziale:
          csvRow['stazione_energia.proc.dataAvvisoParziale'] || '',
        dataAvvisoSaldo: csvRow['stazione_energia.proc.dataAvvisoSaldo'] || '',
        dataAvvisoTotale:
          csvRow['stazione_energia.proc.dataAvvisoTotale'] || '',
        progAvvisoParziale:
          csvRow['stazione_energia.proc.progAvvisoParziale'] || '',
        progAvvisoSaldo: csvRow['stazione_energia.proc.progAvvisoSaldo'] || '',
        progAvvisoTotale:
          csvRow['stazione_energia.proc.progAvvisoTotale'] || '',
        dataConformita: csvRow['stazione_energia.proc.dataConformita'] || '',
        rapportoCollaudo:
          csvRow['stazione_energia.proc.rapportoCollaudo'] || '',
      },
    },

    // Batterie
    batterie: {
      esistenti: {
        costruttore: csvRow['batterie.esistenti.costruttore'] || '',
        modello: csvRow['batterie.esistenti.modello'] || '',
        numPacchi: csvRow['batterie.esistenti.numPacchi'] || '',
        capacita: csvRow['batterie.esistenti.capacita'] || '',
        tipo: csvRow['batterie.esistenti.tipo'] || '',
        annoInstallazione: csvRow['batterie.esistenti.annoInstallazione'] || '',
        presenzaGE: csvRow['batterie.esistenti.presenzaGE'] || '',
      },
      nuove: {
        fornitore: csvRow['batterie.nuove.fornitore'] || '',
        modello: csvRow['batterie.nuove.modello'] || '',
        numPacchi: csvRow['batterie.nuove.numPacchi'] || '',
        capacita: csvRow['batterie.nuove.capacita'] || '',
        tipo: csvRow['batterie.nuove.tipo'] || '',
      },
      proc: {
        progPDB: csvRow['batterie.proc.progPDB'] || '',
        progNetwork: csvRow['batterie.proc.progNetwork'] || '',
        progPDBDismissione: csvRow['batterie.proc.progPDBDismissione'] || '',
        progNetworkDismissione:
          csvRow['batterie.proc.progNetworkDismissione'] || '',
        contrattoSAP: csvRow['batterie.proc.contrattoSAP'] || '',
        fornitoreMerci: csvRow['batterie.proc.fornitoreMerci'] || '',
        progRDA: csvRow['batterie.proc.progRDA'] || '',
        importoRDA: csvRow['batterie.proc.importoRDA'] || '',
        progRDADismissione: csvRow['batterie.proc.progRDADismissione'] || '',
        importoRDADismissione:
          csvRow['batterie.proc.importoRDADismissione'] || '',
        progODA: csvRow['batterie.proc.progODA'] || '',
        dataEmissioneODA: csvRow['batterie.proc.dataEmissioneODA'] || '',
        progODADismissione: csvRow['batterie.proc.progODADismissione'] || '',
        dataEmissioneODADismissione:
          csvRow['batterie.proc.dataEmissioneODADismissione'] || '',
        progCUIPaziale: csvRow['batterie.proc.progCUIPaziale'] || '',
        dataCUIPaziale: csvRow['batterie.proc.dataCUIPaziale'] || '',
        importoCUIPaziale: csvRow['batterie.proc.importoCUIPaziale'] || '',
        progCUISaldo: csvRow['batterie.proc.progCUISaldo'] || '',
        dataCUISaldo: csvRow['batterie.proc.dataCUISaldo'] || '',
        importoCUISaldo: csvRow['batterie.proc.importoCUISaldo'] || '',
        progCUITotale: csvRow['batterie.proc.progCUITotale'] || '',
        dataCUITotale: csvRow['batterie.proc.dataCUITotale'] || '',
        importoCUITotale: csvRow['batterie.proc.importoCUITotale'] || '',
        progCUITotaleDismissione:
          csvRow['batterie.proc.progCUITotaleDismissione'] || '',
        dataCUITotaleDismissione:
          csvRow['batterie.proc.dataCUITotaleDismissione'] || '',
        importoCUITotaleDismissione:
          csvRow['batterie.proc.importoCUITotaleDismissione'] || '',
        dataAvvisoParziale: csvRow['batterie.proc.dataAvvisoParziale'] || '',
        dataAvvisoSaldo: csvRow['batterie.proc.dataAvvisoSaldo'] || '',
        dataAvvisoTotale: csvRow['batterie.proc.dataAvvisoTotale'] || '',
        progAvvisoParziale: csvRow['batterie.proc.progAvvisoParziale'] || '',
        progAvvisoSaldo: csvRow['batterie.proc.progAvvisoSaldo'] || '',
        progAvvisoTotale: csvRow['batterie.proc.progAvvisoTotale'] || '',
        dataAvvisoTotaleDismissione:
          csvRow['batterie.proc.dataAvvisoTotaleDismissione'] || '',
        progAvvisoTotaleDismissione:
          csvRow['batterie.proc.progAvvisoTotaleDismissione'] || '',
        dataConformita: csvRow['batterie.proc.dataConformita'] || '',
        rapportoCollaudo: csvRow['batterie.proc.rapportoCollaudo'] || '',
      },
    },

    // Condizionatori
    condizionatori: {
      esistenti: {
        costruttore: csvRow['condizionatori.esistenti.costruttore'] || '',
        modello: csvRow['condizionatori.esistenti.modello'] || '',
        numero: csvRow['condizionatori.esistenti.numero'] || '',
        taglia: csvRow['condizionatori.esistenti.taglia'] || '',
        tipo: csvRow['condizionatori.esistenti.tipo'] || '',
        annoInstallazione:
          csvRow['condizionatori.esistenti.annoInstallazione'] || '',
      },
      nuovi: {
        fornitore: csvRow['condizionatori.nuovi.fornitore'] || '',
        modello: csvRow['condizionatori.nuovi.modello'] || '',
        numero: csvRow['condizionatori.nuovi.numero'] || '',
        taglia: csvRow['condizionatori.nuovi.taglia'] || '',
        tipo: csvRow['condizionatori.nuovi.tipo'] || '',
      },
      proc: {
        progPDB: csvRow['condizionatori.proc.progPDB'] || '',
        progNetwork: csvRow['condizionatori.proc.progNetwork'] || '',
        contrattoSAP: csvRow['condizionatori.proc.contrattoSAP'] || '',
        fornitoreMerci: csvRow['condizionatori.proc.fornitoreMerci'] || '',
        progRDA: csvRow['condizionatori.proc.progRDA'] || '',
        importoRDA: csvRow['condizionatori.proc.importoRDA'] || '',
        progODA: csvRow['condizionatori.proc.progODA'] || '',
        dataEmissioneODA: csvRow['condizionatori.proc.dataEmissioneODA'] || '',
        progCUIPaziale: csvRow['condizionatori.proc.progCUIPaziale'] || '',
        dataCUIPaziale: csvRow['condizionatori.proc.dataCUIPaziale'] || '',
        importoCUIPaziale:
          csvRow['condizionatori.proc.importoCUIPaziale'] || '',
        progCUISaldo: csvRow['condizionatori.proc.progCUISaldo'] || '',
        dataCUISaldo: csvRow['condizionatori.proc.dataCUISaldo'] || '',
        importoCUISaldo: csvRow['condizionatori.proc.importoCUISaldo'] || '',
        dataCUITotale: csvRow['condizionatori.proc.dataCUITotale'] || '',
        importoCUITotale: csvRow['condizionatori.proc.importoCUITotale'] || '',
        dataAvvisoParziale:
          csvRow['condizionatori.proc.dataAvvisoParziale'] || '',
        dataAvvisoSaldo: csvRow['condizionatori.proc.dataAvvisoSaldo'] || '',
        progAvvisoParziale:
          csvRow['condizionatori.proc.progAvvisoParziale'] || '',
        progAvvisoSaldo: csvRow['condizionatori.proc.progAvvisoSaldo'] || '',
        dataConformita: csvRow['condizionatori.proc.dataConformita'] || '',
        rapportoCollaudo: csvRow['condizionatori.proc.rapportoCollaudo'] || '',
      },
    },

    // Dati completi per riferimento
    _datiCompleti: csvRow,
  };
};

export default CsvImport;
