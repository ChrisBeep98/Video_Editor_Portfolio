# Prompt de Validación del Framework (Self-Validation Rules)

Copia y pega este prompt para auditar la consistencia del framework `Graph-Design-Framework/`. Excluye siempre `_archive/`, que conserva historia de proyectos anteriores. Sigue el brief activo de portfolio; nombres de fuentes y colores se validan contra los archivos actuales, no contra la antigua identidad de GO AMS.

***

**PROMPT PARA AUDITAR EL FRAMEWORK:**

> "Ejecuta una auditoría completa del framework `Graph-Design-Framework/` (excluyendo `_archive/` y `references/`) con estas reglas. Por cada una reporta ✅ PASS o ❌ FAIL con detalle.
>
> **Reglas:**
>
> 1. **BRAND_CONSISTENCY:** Contrasta las propuestas tipográficas y cromáticas con `project-context/context.md`, `sections/design-system/Design-System.md` y `design-system/*.tokens.json`. Las menciones históricas o comparativas no son errores por sí solas; marca como fallo solo una instrucción activa que contradiga el brief (por ejemplo, Inter/Playfair como fuente obligatoria o el palette anterior como identidad vigente).
>
> 2. **PATH_VALIDITY:** Ningún doc activo referencia la raíz muerta `context-Docs/`. Todo enlace relativo `[texto](./archivo.md)` apunta a un archivo existente. Verificar especialmente `ONBOARDING-AI-protocol.md`, `START-HERE.md`, ambos README y `AWWWARDS-CINEMATIC-ACTS.md`.
>
> 3. **TOKEN_REFERENCE:** Antes de app migration, cada token citado debe existir in `design-system/Foundations.tokens.json`, `Light.tokens.json`, o `Dark.tokens.json`. Después de migrar, confirma además el mapeo a CSS custom properties en el app real.
>
> 4. **MOTION_TOKEN_SYNC:** Antes de app migration, confirma que los tokens compartidos documentados existen en `Foundations.tokens.json`. Después, compara el módulo de motion real con los tokens y lista cualquier valor inline repetido como deuda.
>
> 5. **SECTION_SYNC:** Si la aplicación existe, compara su orden de secciones con los contextos y mapa de scroll que existan. No exijas esos archivos antes de que la estructura real sea conocida.
>
> 6. **BIMODAL_RULE:** El sistema conserva Light y Dark y revisa ambos. Un componente puede usar una composición de tema específica si el brief lo justifica y su legibilidad sigue comprobada.
>
> 7. **SKILL_FRONTMATTER:** Cada `.md` en `Design-Agent-Skills/` (excepto README) tiene frontmatter `name` + `description`.
>
> 8. **CHANGELOG_CURRENT:** La última entrada del `CHANGELOG.md` es igual o posterior a la última actualización de `context.md`.
>
> **Formato de reporte:**
> ```
> ── Framework Validation Report ──
> Date: [fecha]
> 1. BRAND_CONSISTENCY:  ✅/❌ (detalle)
> 2. PATH_VALIDITY:      ✅/❌
> 3. TOKEN_REFERENCE:    ✅/❌
> 4. MOTION_TOKEN_SYNC:  ✅/❌
> 5. SECTION_SYNC:       ✅/❌
> 6. BIMODAL_RULE:       ✅/❌
> 7. SKILL_FRONTMATTER:  ✅/❌
> 8. CHANGELOG_CURRENT:  ✅/❌
> Score: X/8 PASSED
> ```"

***

> **Cuándo ejecutar:** tras sesiones que modifiquen el framework (skills, DS, contexto). Mínimo 1 vez al mes.
