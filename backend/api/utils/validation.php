<?php
declare(strict_types=1);

final class Validador
{
    private array $errores = [];

    public function __construct(private readonly array $datos) {}

    public function texto(string $campo, int $max, bool $requerido = true): ?string
    {
        $valor = $this->datos[$campo] ?? null;
        if ($valor === null || (is_string($valor) && trim($valor) === '')) {
            if ($requerido) {
                $this->errores[$campo] = 'Es obligatorio';
            }
            return null;
        }
        if (!is_string($valor)) {
            $this->errores[$campo] = 'Debe ser texto';
            return null;
        }
        $valor = trim($valor);
        if (mb_strlen($valor) > $max) {
            $this->errores[$campo] = "Máximo $max caracteres";
        }
        return $valor;
    }

    public function correo(string $campo, bool $requerido = true): ?string
    {
        $valor = $this->texto($campo, 254, $requerido);
        if ($valor !== null && filter_var($valor, FILTER_VALIDATE_EMAIL) === false) {
            $this->errores[$campo] = 'Correo no válido';
        }
        return $valor === null ? null : mb_strtolower($valor);
    }

    public function contrasena(string $campo): ?string
    {
        $valor = $this->datos[$campo] ?? null;
        if (!is_string($valor) || $valor === '') {
            $this->errores[$campo] = 'Es obligatoria';
            return null;
        }
        if (mb_strlen($valor) < 8) {
            $this->errores[$campo] = 'Mínimo 8 caracteres';
        } elseif (strlen($valor) > 72) {
            $this->errores[$campo] = 'Máximo 72 bytes';
        }
        return $valor;
    }

    public function entero(string $campo, bool $requerido = true, int $min = 1, ?int $max = null): ?int
    {
        $valor = $this->datos[$campo] ?? null;
        if ($valor === null || $valor === '') {
            if ($requerido) {
                $this->errores[$campo] = 'Es obligatorio';
            }
            return null;
        }
        $entero = filter_var($valor, FILTER_VALIDATE_INT);
        if ($entero === false || $entero < $min || ($max !== null && $entero > $max)) {
            $this->errores[$campo] = 'Número no válido';
            return null;
        }
        return $entero;
    }

    public function fecha(string $campo, bool $requerido = true): ?string
    {
        $valor = $this->texto($campo, 10, $requerido);
        if ($valor === null) {
            return null;
        }
        $f = DateTimeImmutable::createFromFormat('!Y-m-d', $valor);
        if ($f === false || $f->format('Y-m-d') !== $valor) {
            $this->errores[$campo] = 'Fecha no válida (AAAA-MM-DD)';
            return null;
        }
        return $valor;
    }

    public function opcion(string $campo, array $opciones, bool $requerido = true): ?string
    {
        $valor = $this->texto($campo, 50, $requerido);
        if ($valor !== null && !in_array($valor, $opciones, true)) {
            $this->errores[$campo] = 'Valor no permitido';
            return null;
        }
        return $valor;
    }

    public function booleano(string $campo, bool $requerido = true): ?bool
    {
        $valor = $this->datos[$campo] ?? null;
        if ($valor === null) {
            if ($requerido) {
                $this->errores[$campo] = 'Es obligatorio';
            }
            return null;
        }
        if (!is_bool($valor)) {
            $this->errores[$campo] = 'Debe ser verdadero o falso';
            return null;
        }
        return $valor;
    }

    public function listaEnteros(string $campo): array
    {
        $valor = $this->datos[$campo] ?? null;
        if (!is_array($valor)) {
            $this->errores[$campo] = 'Debe ser una lista';
            return [];
        }
        $lista = [];
        foreach ($valor as $v) {
            $entero = filter_var($v, FILTER_VALIDATE_INT);
            if ($entero === false || $entero < 1) {
                $this->errores[$campo] = 'Contiene valores no válidos';
                return [];
            }
            $lista[] = $entero;
        }
        return array_values(array_unique($lista));
    }

    public function error(string $campo, string $mensaje): void
    {
        $this->errores[$campo] = $mensaje;
    }

    public function validar(): void
    {
        if ($this->errores) {
            throw new ApiException('Datos no válidos', 422, $this->errores);
        }
    }
}

function id_de_consulta(): int
{
    $id = filter_var($_GET['id'] ?? null, FILTER_VALIDATE_INT);
    if ($id === false || $id === null || $id < 1) {
        throw new ApiException('Falta el parámetro id', 400);
    }
    return $id;
}
