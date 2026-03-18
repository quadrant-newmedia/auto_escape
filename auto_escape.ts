/**
    A simple string wrapper. 
    By wrapping a string in TrustedHTML, you are declaring that the value is safe/trusted HTML, and doesn't need escaping.
 */
export class TrustedHTML {
    constructor(public readonly html: string) {}
}

/**
    Replace <>&"' with html entities.
 */
export function escape_html(value: string): string {
    return value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

/**
    Represents all of the types which can be passed to auto_escape.
 */
export type Renderable = string | number | TrustedHTML | Renderable[];

function render(value: Renderable): string {
    if (typeof value == "string") return escape_html(value);
    if (typeof value == "number") return value.toString();
    if (Array.isArray(value)) {
        return value.map(render).join("");
    }
    return value.html;
}

/**
    Intended to be used as the tag function in a tagged template literal.
    auto_escape`<b>${user.name}</b>` == '<b>Jane Doe</b>'
 */
export function auto_escape(
    static_parts: TemplateStringsArray,
    ...expressions: Renderable[]
): TrustedHTML {
    let result = "";
    for (let i = 0; i < static_parts.length; i++) {
        result += static_parts[i];
        result += render(expressions[i] ?? "");
    }
    return new TrustedHTML(result);
}
