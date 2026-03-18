import { TrustedHTML, auto_escape } from "./auto_escape.js";

function assert(condition: boolean) {
    if (!condition) throw new Error();
}

// Static parts aren't escaped
assert(auto_escape`<i></i>`.html == "<i></i>");
// You can insert regular characters
assert(auto_escape`<i>${"apple"}</i>`.html == "<i>apple</i>");
// You can insert numbers
assert(auto_escape`<i>${1}</i>`.html == "<i>1</i>");
// You can pass arrays
assert(auto_escape`<i>${[1, 2, 3]}</i>`.html == "<i>123</i>");

// dynamic parts are escaped
assert(
    auto_escape`<i>${"<>\"'&"}</i>`.html == "<i>&lt;&gt;&quot;&#039;&amp;</i>",
);
// it's composable
const inner = auto_escape`<i>${3}</i>`;
assert(auto_escape`<b>${inner}</b>`.html == "<b><i>3</i></b>");

// You can use TrustedHTML to trust other sources of HTML
assert(
    auto_escape`<i>${new TrustedHTML("<i></i>")}</i>`.html == "<i><i></i></i>",
);

// You can put expressions in attributes
assert(
    auto_escape`<a href="mailto:${'"John Doe" <john@example.com>'}">email John Doe</a>`
        .html ==
        '<a href="mailto:&quot;John Doe&quot; &lt;john@example.com&gt;">email John Doe</a>',
);

// Slightly more complex case
const users = [
    { first_name: "Alex", last_name: "Fischer" },
    { first_name: "John", last_name: "Doe" },
    { first_name: "Jane", last_name: "Doe" },
];
assert(
    auto_escape`
        <ul>
            ${users.map((u) => auto_escape`<li>${u.first_name} ${u.last_name}</li>`)}
        </ul>
    `.html ==
        `
        <ul>
            <li>Alex Fischer</li><li>John Doe</li><li>Jane Doe</li>
        </ul>
    `,
);

console.log("tests passed ✓");
