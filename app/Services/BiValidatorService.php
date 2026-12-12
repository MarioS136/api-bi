<?php

namespace App\Services;

class BiValidatorService
{
    public function validate(string $bi): array{
        //limpa tudo e deixa em maiúsculo
        $bi=strtoupper(trim($bi));
        $bi=str_replace([' ', ' '], '', $bi);

        $errors=[];
        if(strlen($bi) != 14){
            $errors[]="O BI deve ter 14 caracteres";
        }
        if(!preg_match('/^[0-9]{9}[A-Z]{2}[0-9]{3}$/', $bi)){
            $errors[]="Formato inválido. Esperando: 9 digitdos + 2letras + 3 digitos";
        }

        $provincias=['LA', 'BG', 'BE', 'BI', 'CB',
                    'KN', 'KS', 'CU', 'HL', 'HM',
                    'LN', 'LS', 'MJ', 'MX', 'NB',
                    'UI', 'ZA', 'IB', 'CD', 'CG','ML'];
        $codigo=substr($bi, 9, 2);
        if(strlen($bi) === 14 && !in_array($codigo, $provincias)){
            $errors[]="Código de província inválido: $codigo";
        }

        $isValaid=empty($errors);

        return[
            'bi'=>$bi,
            'is_valid'=>$isValaid,
            'details'=>$isValaid ?[
                'numero'=>substr($bi, 0, 9),
                'codigo_provincia'=>substr($bi, 9, 2),
                'sequencia'=>substr($bi, 11, 3),
            ] : null,
            'errors'=>$errors,
        ];
    }
}
