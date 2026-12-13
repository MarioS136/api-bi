import {useState, useEffect} from 'react';
import { Head } from '@inertiajs/react';

const PROVINCIAS={
    LA:'Luanda', BG:'Benguela', BE:'Bengo', BI:'Bié', CB:'Cabinda',
    KN:'Cuanza Norte', KS:'Cuanza Sul', CU:'Cunene', HL:'Huíla', HM:'Huambo',
    LN:'Lunda Norte', LS:'Lunda Sul', MJ:'Malanje', MX:'Moxico', NB:'Namibe',
    UI:'Uíge', ZA:'Zaíre', IB:'Icolo e Bengo', CD:'Cuando', CG:'Cubango',
    ML:'Moxico Leste'
};

export default function ValidateBi(){
    const [bi, setBi]=useState('');
    const [result, setResult]=useState(null);
    const [loading, setLoading]=useState(false);
    const [countdown, setCountdown]=useState(0);
    const [copied, setCopied]=useState(false);
    

    useEffect(()=>{
        if(countdown<=0) return;
        const timer=setTimeout(()=>setCountdown(countdown-1), 1000);
        return ()=>clearTimeout(timer);
    }, [countdown]);

    const handleSubmit=async(e)=>{
        e.preventDefault();
        setLoading(true);
        setResult(null);

        try{
            const fd=new FormData();
            fd.append('bi', bi);

            const response=await fetch('/api/v1/validate-bi', {
                method:'POST',
                headers:{
                    },
                body: fd,
            });

            if(response.status === 429){
                setResult({
                    is_valid: false,
                    message: "Muitas tentativas. Espere 1 minuto e tenta de novo."
                });
                setCountdown(60);
                setLoading(false);
                return;
            }

            const data=await response.json();
            setResult(data);
        } catch(e){
            console.error('ERRO REAL DO FETCH:', e)
            setResult({is_valid: false, errors: ['Erro ao ligar à API' + e.message] });
        }

        setLoading(false);
    };

    return(
        <div className="min-h-screen flex items-center justify-center bg-gray-100 p-r">
            <Head title="validar BI" />
            <div className="bg-white p-8 rounded-2x1 shadow-lg w-full max-w-md">
                <h1 className="text-2x1 font-bold textcenter mb-1">Validar BI Angolano</h1>
                <p className="text-gray-500 text-center text-sm mb-6">Ex: 004123456LA041</p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <input
                        value={bi}
                        onChange={(e) => setBi(e.target.value.toUpperCase())}
                        placeholder="Escreve o BI aqui"
                        className="w-full border rounded-lg p-3 uppercase focus:outline-none focus:ring-2 focus:ring-blue-500"
                        maxLength={14}
                    />
                    <button
                        type="submit"
                        disabled={loading || countdown > 0}
                        style={{
                            width:'100%',
                            backgroundColor: '#2563eb',
                            color: 'white',
                            fontWeight: 'bold',
                            padding: '12px',
                            borderRadius: '10px',
                            border: 'none',
                            cursor: 'pointer'
                        }}
                    >
                        {countdown > 0
                        ? `Aguardando ${countdown}s`
                        :loading ? 'A validar...'
                        : 'Validar BI'}
                    </button>

                    <div style={{display:'flex', gap:'10px', marginTop:'10px'}}>
                        <button 
                            type="button"
                            onClick={()=>{
                                if(!result) return;
                                navigator.clipboard.writeText(`BI ${bi} - ${result.is_valid ? 'Válido' : 'Inválido'}`);
                                setCopied(true);
                                setTimeout(() => setCopied(false), 2000)
                            }}
                            disabled={!result}
                            style={{flex:1, padding:'12px', backgroundColor:'#e5e7eb', color:'black', fontWeight:'bold', border:'none', borderRadius:'10px', cursor:'pointer'}}
                        >
                            {copied ? 'Copiado' : 'Copiar'}
                        </button>

                        <button
                            type="button"
                            onClick={()=>{
                                setBi("");
                                setResult(null);
                                setCountdown(0);
                            }}
                            style={{flex:1, padding:'12px', backgroundColor:'#fee2e2', color:'black', fontWeight:'bold', border:'none', borderRadius:'10px', cursor:'pointer'}}
                        
                        >
                            Limpar
                        </button>
                    </div>
                </form>

                {result && (
                    <div className={`mt-6 p-4 rounded-lg ${result.is_valid ? 'bg-green-50 border border-gree-200': 'bg-red-50 border border-red-200'}`}>
                        <p className={`font-bold text-lg ${result.is_valid ? 'text-green-700' : 'text-red-700'}`}>
                            {result.message?.includes("Muitas tentativas. Espere 1 minuto e tenta de novo.")
                            ? 'Muitas tentativas. Espere 1 minuto e tenta de novo.'
                            :result.is_valid 
                            ? 'BI Válido' 
                            : 'BI Inválido'}
                        </p>
                        {result.is_valid && result.details && (
                            <div className="mt-2 text-sm text-gray-700 space-y-1">
                                <p><b>Número:</b> {result.details.numero}</p>
                                <p><b>Província:</b> {PROVINCIAS[result.details.codigo_provincia] || result.details.codigo_provincia}</p>
                                <p><b>Sequência:</b> {result.details.sequencia}</p>
                            </div>
                        )}
                        {!result.is_valid && <p className="mt-2 text-sm text-gray-700"><b>Província tentada:</b> {PROVINCIAS[bi.slice(9, 11)] || bi.slice(9, 11)}</p>}
                        {!result.is_valid && result.errors && (
                            <ul className="mt-2 text-sm text-red-600 list-disc pl-5">
                                {(Array.isArray(result.errors) ? result.errors : Object.values(result.errors).flat()).map((err, i) => <li key={i}>{err}</li>)}
                            </ul>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}