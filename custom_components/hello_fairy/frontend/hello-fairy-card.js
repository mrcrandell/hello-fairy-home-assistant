// node_modules/@lit/reactive-element/css-tag.js
var e = globalThis, t = e.ShadowRoot && (e.ShadyCSS === void 0 || e.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, n = Symbol(), r = /* @__PURE__ */ new WeakMap(), i = class {
	constructor(e, t, r) {
		if (this._$cssResult$ = !0, r !== n) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
		this.cssText = e, this.t = t;
	}
	get styleSheet() {
		let e = this.o, n = this.t;
		if (t && e === void 0) {
			let t = n !== void 0 && n.length === 1;
			t && (e = r.get(n)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), t && r.set(n, e));
		}
		return e;
	}
	toString() {
		return this.cssText;
	}
}, a = (e) => new i(typeof e == "string" ? e : e + "", void 0, n), o = (e, ...t) => new i(e.length === 1 ? e[0] : t.reduce((t, n, r) => t + ((e) => {
	if (!0 === e._$cssResult$) return e.cssText;
	if (typeof e == "number") return e;
	throw Error("Value passed to 'css' function must be a 'css' function result: " + e + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
})(n) + e[r + 1], e[0]), e, n), s = (n, r) => {
	if (t) n.adoptedStyleSheets = r.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
	else for (let t of r) {
		let r = document.createElement("style"), i = e.litNonce;
		i !== void 0 && r.setAttribute("nonce", i), r.textContent = t.cssText, n.appendChild(r);
	}
}, c = t ? (e) => e : (e) => e instanceof CSSStyleSheet ? ((e) => {
	let t = "";
	for (let n of e.cssRules) t += n.cssText;
	return a(t);
})(e) : e, { is: l, defineProperty: u, getOwnPropertyDescriptor: d, getOwnPropertyNames: f, getOwnPropertySymbols: ee, getPrototypeOf: te } = Object, p = globalThis, m = p.trustedTypes, ne = m ? m.emptyScript : "", re = p.reactiveElementPolyfillSupport, h = (e, t) => e, g = {
	toAttribute(e, t) {
		switch (t) {
			case Boolean:
				e = e ? ne : null;
				break;
			case Object:
			case Array: e = e == null ? e : JSON.stringify(e);
		}
		return e;
	},
	fromAttribute(e, t) {
		let n = e;
		switch (t) {
			case Boolean:
				n = e !== null;
				break;
			case Number:
				n = e === null ? null : Number(e);
				break;
			case Object:
			case Array: try {
				n = JSON.parse(e);
			} catch {
				n = null;
			}
		}
		return n;
	}
}, ie = (e, t) => !l(e, t), _ = {
	attribute: !0,
	type: String,
	converter: g,
	reflect: !1,
	useDefault: !1,
	hasChanged: ie
};
Symbol.metadata ??= Symbol("metadata"), p.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
var v = class extends HTMLElement {
	static addInitializer(e) {
		this._$Ei(), (this.l ??= []).push(e);
	}
	static get observedAttributes() {
		return this.finalize(), this._$Eh && [...this._$Eh.keys()];
	}
	static createProperty(e, t = _) {
		if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
			let n = Symbol(), r = this.getPropertyDescriptor(e, n, t);
			r !== void 0 && u(this.prototype, e, r);
		}
	}
	static getPropertyDescriptor(e, t, n) {
		let { get: r, set: i } = d(this.prototype, e) ?? {
			get() {
				return this[t];
			},
			set(e) {
				this[t] = e;
			}
		};
		return {
			get: r,
			set(t) {
				let a = r?.call(this);
				i?.call(this, t), this.requestUpdate(e, a, n);
			},
			configurable: !0,
			enumerable: !0
		};
	}
	static getPropertyOptions(e) {
		return this.elementProperties.get(e) ?? _;
	}
	static _$Ei() {
		if (this.hasOwnProperty(h("elementProperties"))) return;
		let e = te(this);
		e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
	}
	static finalize() {
		if (this.hasOwnProperty(h("finalized"))) return;
		if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(h("properties"))) {
			let e = this.properties, t = [...f(e), ...ee(e)];
			for (let n of t) this.createProperty(n, e[n]);
		}
		let e = this[Symbol.metadata];
		if (e !== null) {
			let t = litPropertyMetadata.get(e);
			if (t !== void 0) for (let [e, n] of t) this.elementProperties.set(e, n);
		}
		this._$Eh = /* @__PURE__ */ new Map();
		for (let [e, t] of this.elementProperties) {
			let n = this._$Eu(e, t);
			n !== void 0 && this._$Eh.set(n, e);
		}
		this.elementStyles = this.finalizeStyles(this.styles);
	}
	static finalizeStyles(e) {
		let t = [];
		if (Array.isArray(e)) {
			let n = new Set(e.flat(1 / 0).reverse());
			for (let e of n) t.unshift(c(e));
		} else e !== void 0 && t.push(c(e));
		return t;
	}
	static _$Eu(e, t) {
		let n = t.attribute;
		return !1 === n ? void 0 : typeof n == "string" ? n : typeof e == "string" ? e.toLowerCase() : void 0;
	}
	constructor() {
		super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
	}
	_$Ev() {
		this._$ES = new Promise((e) => this.enableUpdating = e), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((e) => e(this));
	}
	addController(e) {
		(this._$EO ??= /* @__PURE__ */ new Set()).add(e), this.renderRoot !== void 0 && this.isConnected && e.hostConnected?.();
	}
	removeController(e) {
		this._$EO?.delete(e);
	}
	_$E_() {
		let e = /* @__PURE__ */ new Map(), t = this.constructor.elementProperties;
		for (let n of t.keys()) this.hasOwnProperty(n) && (e.set(n, this[n]), delete this[n]);
		e.size > 0 && (this._$Ep = e);
	}
	createRenderRoot() {
		let e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
		return s(e, this.constructor.elementStyles), e;
	}
	connectedCallback() {
		this.renderRoot ??= this.createRenderRoot(), this.enableUpdating(!0), this._$EO?.forEach((e) => e.hostConnected?.());
	}
	enableUpdating(e) {}
	disconnectedCallback() {
		this._$EO?.forEach((e) => e.hostDisconnected?.());
	}
	attributeChangedCallback(e, t, n) {
		this._$AK(e, n);
	}
	_$ET(e, t) {
		let n = this.constructor.elementProperties.get(e), r = this.constructor._$Eu(e, n);
		if (r !== void 0 && !0 === n.reflect) {
			let i = (n.converter?.toAttribute === void 0 ? g : n.converter).toAttribute(t, n.type);
			this._$Em = e, i == null ? this.removeAttribute(r) : this.setAttribute(r, i), this._$Em = null;
		}
	}
	_$AK(e, t) {
		let n = this.constructor, r = n._$Eh.get(e);
		if (r !== void 0 && this._$Em !== r) {
			let e = n.getPropertyOptions(r), i = typeof e.converter == "function" ? { fromAttribute: e.converter } : e.converter?.fromAttribute === void 0 ? g : e.converter;
			this._$Em = r;
			let a = i.fromAttribute(t, e.type);
			this[r] = a ?? this._$Ej?.get(r) ?? a, this._$Em = null;
		}
	}
	requestUpdate(e, t, n, r = !1, i) {
		if (e !== void 0) {
			let a = this.constructor;
			if (!1 === r && (i = this[e]), n ??= a.getPropertyOptions(e), !((n.hasChanged ?? ie)(i, t) || n.useDefault && n.reflect && i === this._$Ej?.get(e) && !this.hasAttribute(a._$Eu(e, n)))) return;
			this.C(e, t, n);
		}
		!1 === this.isUpdatePending && (this._$ES = this._$EP());
	}
	C(e, t, { useDefault: n, reflect: r, wrapped: i }, a) {
		n && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(e) && (this._$Ej.set(e, a ?? t ?? this[e]), !0 !== i || a !== void 0) || (this._$AL.has(e) || (this.hasUpdated || n || (t = void 0), this._$AL.set(e, t)), !0 === r && this._$Em !== e && (this._$Eq ??= /* @__PURE__ */ new Set()).add(e));
	}
	async _$EP() {
		this.isUpdatePending = !0;
		try {
			await this._$ES;
		} catch (e) {
			Promise.reject(e);
		}
		let e = this.scheduleUpdate();
		return e != null && await e, !this.isUpdatePending;
	}
	scheduleUpdate() {
		return this.performUpdate();
	}
	performUpdate() {
		if (!this.isUpdatePending) return;
		if (!this.hasUpdated) {
			if (this.renderRoot ??= this.createRenderRoot(), this._$Ep) {
				for (let [e, t] of this._$Ep) this[e] = t;
				this._$Ep = void 0;
			}
			let e = this.constructor.elementProperties;
			if (e.size > 0) for (let [t, n] of e) {
				let { wrapped: e } = n, r = this[t];
				!0 !== e || this._$AL.has(t) || r === void 0 || this.C(t, void 0, n, r);
			}
		}
		let e = !1, t = this._$AL;
		try {
			e = this.shouldUpdate(t), e ? (this.willUpdate(t), this._$EO?.forEach((e) => e.hostUpdate?.()), this.update(t)) : this._$EM();
		} catch (t) {
			throw e = !1, this._$EM(), t;
		}
		e && this._$AE(t);
	}
	willUpdate(e) {}
	_$AE(e) {
		this._$EO?.forEach((e) => e.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(e)), this.updated(e);
	}
	_$EM() {
		this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = !1;
	}
	get updateComplete() {
		return this.getUpdateComplete();
	}
	getUpdateComplete() {
		return this._$ES;
	}
	shouldUpdate(e) {
		return !0;
	}
	update(e) {
		this._$Eq &&= this._$Eq.forEach((e) => this._$ET(e, this[e])), this._$EM();
	}
	updated(e) {}
	firstUpdated(e) {}
};
v.elementStyles = [], v.shadowRootOptions = { mode: "open" }, v[h("elementProperties")] = /* @__PURE__ */ new Map(), v[h("finalized")] = /* @__PURE__ */ new Map(), re?.({ ReactiveElement: v }), (p.reactiveElementVersions ??= []).push("2.1.2");
// node_modules/lit-html/lit-html.js
var y = globalThis, b = (e) => e, x = y.trustedTypes, ae = x ? x.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, S = "$lit$", C = `lit$${Math.random().toFixed(9).slice(2)}$`, w = "?" + C, oe = `<${w}>`, T = document, E = () => T.createComment(""), D = (e) => e === null || typeof e != "object" && typeof e != "function", O = Array.isArray, k = (e) => O(e) || typeof e?.[Symbol.iterator] == "function", A = "[ 	\n\f\r]", j = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, se = /-->/g, ce = />/g, M = RegExp(`>|${A}(?:([^\\s"'>=/]+)(${A}*=${A}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`, "g"), le = /'/g, ue = /"/g, de = /^(?:script|style|textarea|title)$/i, N = ((e) => (t, ...n) => ({
	_$litType$: e,
	strings: t,
	values: n
}))(1), P = Symbol.for("lit-noChange"), F = Symbol.for("lit-nothing"), I = /* @__PURE__ */ new WeakMap(), L = T.createTreeWalker(T, 129);
function R(e, t) {
	if (!O(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
	return ae === void 0 ? t : ae.createHTML(t);
}
var z = (e, t) => {
	let n = e.length - 1, r = [], i, a = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = j;
	for (let t = 0; t < n; t++) {
		let n = e[t], s, c, l = -1, u = 0;
		for (; u < n.length && (o.lastIndex = u, c = o.exec(n), c !== null);) u = o.lastIndex, o === j ? c[1] === "!--" ? o = se : c[1] === void 0 ? c[2] === void 0 ? c[3] !== void 0 && (o = M) : (de.test(c[2]) && (i = RegExp("</" + c[2], "g")), o = M) : o = ce : o === M ? c[0] === ">" ? (o = i ?? j, l = -1) : c[1] === void 0 ? l = -2 : (l = o.lastIndex - c[2].length, s = c[1], o = c[3] === void 0 ? M : c[3] === "\"" ? ue : le) : o === ue || o === le ? o = M : o === se || o === ce ? o = j : (o = M, i = void 0);
		let d = o === M && e[t + 1].startsWith("/>") ? " " : "";
		a += o === j ? n + oe : l >= 0 ? (r.push(s), n.slice(0, l) + S + n.slice(l) + C + d) : n + C + (l === -2 ? t : d);
	}
	return [R(e, a + (e[n] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), r];
}, B = class e {
	constructor({ strings: t, _$litType$: n }, r) {
		let i;
		this.parts = [];
		let a = 0, o = 0, s = t.length - 1, c = this.parts, [l, u] = z(t, n);
		if (this.el = e.createElement(l, r), L.currentNode = this.el.content, n === 2 || n === 3) {
			let e = this.el.content.firstChild;
			e.replaceWith(...e.childNodes);
		}
		for (; (i = L.nextNode()) !== null && c.length < s;) {
			if (i.nodeType === 1) {
				if (i.hasAttributes()) for (let e of i.getAttributeNames()) if (e.endsWith(S)) {
					let t = u[o++], n = i.getAttribute(e).split(C), r = /([.?@])?(.*)/.exec(t);
					c.push({
						type: 1,
						index: a,
						name: r[2],
						strings: n,
						ctor: r[1] === "." ? fe : r[1] === "?" ? pe : r[1] === "@" ? me : W
					}), i.removeAttribute(e);
				} else e.startsWith(C) && (c.push({
					type: 6,
					index: a
				}), i.removeAttribute(e));
				if (de.test(i.tagName)) {
					let e = i.textContent.split(C), t = e.length - 1;
					if (t > 0) {
						i.textContent = x ? x.emptyScript : "";
						for (let n = 0; n < t; n++) i.append(e[n], E()), L.nextNode(), c.push({
							type: 2,
							index: ++a
						});
						i.append(e[t], E());
					}
				}
			} else if (i.nodeType === 8) {
				if (i.data === w) c.push({
					type: 2,
					index: a
				});
				else {
					let e = -1;
					for (; (e = i.data.indexOf(C, e + 1)) !== -1;) c.push({
						type: 7,
						index: a
					}), e += C.length - 1;
				}
			}
			a++;
		}
	}
	static createElement(e, t) {
		let n = T.createElement("template");
		return n.innerHTML = e, n;
	}
};
function V(e, t, n = e, r) {
	if (t === P) return t;
	let i = r === void 0 ? n._$Cl : n._$Co?.[r], a = D(t) ? void 0 : t._$litDirective$;
	return i?.constructor !== a && (i?._$AO?.(!1), a === void 0 ? i = void 0 : (i = new a(e), i._$AT(e, n, r)), r === void 0 ? n._$Cl = i : (n._$Co ??= [])[r] = i), i !== void 0 && (t = V(e, i._$AS(e, t.values), i, r)), t;
}
var H = class {
	constructor(e, t) {
		this._$AV = [], this._$AN = void 0, this._$AD = e, this._$AM = t;
	}
	get parentNode() {
		return this._$AM.parentNode;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	u(e) {
		let { el: { content: t }, parts: n } = this._$AD, r = (e?.creationScope ?? T).importNode(t, !0);
		L.currentNode = r;
		let i = L.nextNode(), a = 0, o = 0, s = n[0];
		for (; s !== void 0;) {
			if (a === s.index) {
				let t;
				s.type === 2 ? t = new U(i, i.nextSibling, this, e) : s.type === 1 ? t = new s.ctor(i, s.name, s.strings, this, e) : s.type === 6 && (t = new he(i, this, e)), this._$AV.push(t), s = n[++o];
			}
			a !== s?.index && (i = L.nextNode(), a++);
		}
		return L.currentNode = T, r;
	}
	p(e) {
		let t = 0;
		for (let n of this._$AV) n !== void 0 && (n.strings === void 0 ? n._$AI(e[t]) : (n._$AI(e, n, t), t += n.strings.length - 2)), t++;
	}
}, U = class e {
	get _$AU() {
		return this._$AM?._$AU ?? this._$Cv;
	}
	constructor(e, t, n, r) {
		this.type = 2, this._$AH = F, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = n, this.options = r, this._$Cv = r?.isConnected ?? !0;
	}
	get parentNode() {
		let e = this._$AA.parentNode, t = this._$AM;
		return t !== void 0 && e?.nodeType === 11 && (e = t.parentNode), e;
	}
	get startNode() {
		return this._$AA;
	}
	get endNode() {
		return this._$AB;
	}
	_$AI(e, t = this) {
		e = V(this, e, t), D(e) ? e === F || e == null || e === "" ? (this._$AH !== F && this._$AR(), this._$AH = F) : e !== this._$AH && e !== P && this._(e) : e._$litType$ === void 0 ? e.nodeType === void 0 ? k(e) ? this.k(e) : this._(e) : this.T(e) : this.$(e);
	}
	O(e) {
		return this._$AA.parentNode.insertBefore(e, this._$AB);
	}
	T(e) {
		this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
	}
	_(e) {
		this._$AH !== F && D(this._$AH) ? this._$AA.nextSibling.data = e : this.T(T.createTextNode(e)), this._$AH = e;
	}
	$(e) {
		let { values: t, _$litType$: n } = e, r = typeof n == "number" ? this._$AC(e) : (n.el === void 0 && (n.el = B.createElement(R(n.h, n.h[0]), this.options)), n);
		if (this._$AH?._$AD === r) this._$AH.p(t);
		else {
			let e = new H(r, this), n = e.u(this.options);
			e.p(t), this.T(n), this._$AH = e;
		}
	}
	_$AC(e) {
		let t = I.get(e.strings);
		return t === void 0 && I.set(e.strings, t = new B(e)), t;
	}
	k(t) {
		O(this._$AH) || (this._$AH = [], this._$AR());
		let n = this._$AH, r, i = 0;
		for (let a of t) i === n.length ? n.push(r = new e(this.O(E()), this.O(E()), this, this.options)) : r = n[i], r._$AI(a), i++;
		i < n.length && (this._$AR(r && r._$AB.nextSibling, i), n.length = i);
	}
	_$AR(e = this._$AA.nextSibling, t) {
		for (this._$AP?.(!1, !0, t); e !== this._$AB;) {
			let t = b(e).nextSibling;
			b(e).remove(), e = t;
		}
	}
	setConnected(e) {
		this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
	}
}, W = class {
	get tagName() {
		return this.element.tagName;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	constructor(e, t, n, r, i) {
		this.type = 1, this._$AH = F, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = i, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(/* @__PURE__ */ new String()), this.strings = n) : this._$AH = F;
	}
	_$AI(e, t = this, n, r) {
		let i = this.strings, a = !1;
		if (i === void 0) e = V(this, e, t, 0), a = !D(e) || e !== this._$AH && e !== P, a && (this._$AH = e);
		else {
			let r = e, o, s;
			for (e = i[0], o = 0; o < i.length - 1; o++) s = V(this, r[n + o], t, o), s === P && (s = this._$AH[o]), a ||= !D(s) || s !== this._$AH[o], s === F ? e = F : e !== F && (e += (s ?? "") + i[o + 1]), this._$AH[o] = s;
		}
		a && !r && this.j(e);
	}
	j(e) {
		e === F ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
	}
}, fe = class extends W {
	constructor() {
		super(...arguments), this.type = 3;
	}
	j(e) {
		this.element[this.name] = e === F ? void 0 : e;
	}
}, pe = class extends W {
	constructor() {
		super(...arguments), this.type = 4;
	}
	j(e) {
		this.element.toggleAttribute(this.name, !!e && e !== F);
	}
}, me = class extends W {
	constructor(e, t, n, r, i) {
		super(e, t, n, r, i), this.type = 5;
	}
	_$AI(e, t = this) {
		if ((e = V(this, e, t, 0) ?? F) === P) return;
		let n = this._$AH, r = e === F && n !== F || e.capture !== n.capture || e.once !== n.once || e.passive !== n.passive, i = e !== F && (n === F || r);
		r && this.element.removeEventListener(this.name, this, n), i && this.element.addEventListener(this.name, this, e), this._$AH = e;
	}
	handleEvent(e) {
		typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
	}
}, he = class {
	constructor(e, t, n) {
		this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = n;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AI(e) {
		V(this, e);
	}
}, ge = {
	M: S,
	P: C,
	A: w,
	C: 1,
	L: z,
	R: H,
	D: k,
	V,
	I: U,
	H: W,
	N: pe,
	U: me,
	B: fe,
	F: he
};
(0, y.litHtmlPolyfillSupport)?.(B, U), (y.litHtmlVersions ??= []).push("3.3.3");
var _e = (e, t, n) => {
	let r = n?.renderBefore ?? t, i = r._$litPart$;
	if (i === void 0) {
		let e = n?.renderBefore ?? null;
		r._$litPart$ = i = new U(t.insertBefore(E(), e), e, void 0, n ?? {});
	}
	return i._$AI(e), i;
}, G = globalThis, K = class extends v {
	constructor() {
		super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
	}
	createRenderRoot() {
		let e = super.createRenderRoot();
		return this.renderOptions.renderBefore ??= e.firstChild, e;
	}
	update(e) {
		let t = this.render();
		this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = _e(t, this.renderRoot, this.renderOptions);
	}
	connectedCallback() {
		super.connectedCallback(), this._$Do?.setConnected(!0);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._$Do?.setConnected(!1);
	}
	render() {
		return P;
	}
};
K._$litElement$ = !0, K.finalized = !0, G.litElementHydrateSupport?.({ LitElement: K }), (0, G.litElementPolyfillSupport)?.({ LitElement: K }), (G.litElementVersions ??= []).push("4.2.2");
// frontend/src/domain/colors.ts
function ve(e) {
	if (!/^#[0-9a-f]{6}$/i.test(e)) throw Error("Expected a six-digit color");
	let [t, n, r] = [
		1,
		3,
		5
	].map((t) => parseInt(e.slice(t, t + 2), 16) / 255), i = Math.max(t, n, r), a = i - Math.min(t, n, r), o = 0;
	return a && (o = i === t ? (n - r) / a % 6 : i === n ? (r - t) / a + 2 : (t - n) / a + 4, o = (o * 60 + 360) % 360), [Math.round(o * 10) / 10, i ? Math.round(a / i * 1e3) / 10 : 0];
}
function q([e, t], n = 100) {
	let r = (e % 360 + 360) % 360 / 60, i = Math.max(0, Math.min(100, t)) / 100, a = i * (1 - Math.abs(r % 2 - 1)), o = 1 - i, s = r < 1 ? [
		i,
		a,
		0
	] : r < 2 ? [
		a,
		i,
		0
	] : r < 3 ? [
		0,
		i,
		a
	] : r < 4 ? [
		0,
		a,
		i
	] : r < 5 ? [
		a,
		0,
		i
	] : [
		i,
		0,
		a
	], c = Math.max(0, Math.min(100, n)) / 100;
	return "#" + s.map((e) => Math.round((e + o) * 255 * c).toString(16).padStart(2, "0")).join("");
}
function ye(e) {
	let t = ve(e), n = Math.max(...[
		1,
		3,
		5
	].map((t) => parseInt(e.slice(t, t + 2), 16)));
	return n === 0 ? {
		service: "turn_off",
		data: {}
	} : {
		service: "turn_on",
		data: {
			hs_color: t,
			brightness: n
		}
	};
}
function be(e, t, n = 1) {
	if (e[1] <= n && t[1] <= n) return !0;
	let r = Math.abs(e[0] - t[0]) % 360;
	return Math.min(r, 360 - r) <= n && Math.abs(e[1] - t[1]) <= n;
}
// frontend/src/domain/presets.ts
var xe = "Christmas Red & White", J = Object.freeze([
	{
		id: "white",
		name: "Bright white",
		hs: [0, 0]
	},
	{
		id: "red",
		name: "Christmas red",
		hs: [0, 100]
	},
	{
		id: "orange",
		name: "Halloween orange",
		hs: [11, 100]
	},
	{
		id: "amber",
		name: "Amber",
		hs: [35, 55]
	},
	{
		id: "yellow",
		name: "Yellow",
		hs: [55, 90]
	},
	{
		id: "lime",
		name: "Lime",
		hs: [85, 70]
	},
	{
		id: "green",
		name: "Green",
		hs: [140, 85]
	},
	{
		id: "cyan",
		name: "Cyan",
		hs: [185, 70]
	},
	{
		id: "blue",
		name: "Blue",
		hs: [220, 55]
	},
	{
		id: "purple",
		name: "Purple",
		hs: [275, 55]
	},
	{
		id: "pink",
		name: "Pink",
		hs: [315, 45]
	},
	{
		id: "christmas",
		name: xe,
		effect: xe
	}
].map((e) => Object.freeze({
	...e,
	color: e.hs ? q(e.hs) : void 0
})));
function Se(e) {
	if (e.effect) return {
		service: "turn_on",
		data: { effect: e.effect }
	};
	if (!e.hs) throw Error("Preset needs a color or effect");
	return {
		service: "turn_on",
		data: { hs_color: [...e.hs] }
	};
}
// frontend/src/domain/light-state.ts
function Ce(e) {
	return Array.isArray(e) && e.length === 2 && e.every((e) => typeof e == "number" && Number.isFinite(e)) && e[0] >= 0 && e[0] <= 360 && e[1] >= 0 && e[1] <= 100;
}
function Y(e) {
	if (!e) return {
		exists: !1,
		blocked: !0,
		state: "missing",
		isOn: !1,
		name: "Entity not found",
		level: 100,
		effect: "Solid",
		hs: [0, 0],
		hex: "#ffffff",
		preset: null,
		error: null,
		supportsPattern: !1
	};
	let t = e.attributes, n = t.last_command, r = n && typeof n.action == "string" && typeof n.result == "string" && typeof n.started_at == "string" ? {
		action: n.action,
		result: n.result,
		startedAt: n.started_at,
		finishedAt: typeof n.finished_at == "string" ? n.finished_at : null
	} : void 0, i = t.remembered_state && typeof t.remembered_state == "object" ? t.remembered_state : {}, a = e.state === "on", o = (a ? t.effect : i.effect) ?? i.effect, s = typeof o == "string" && o ? o : "Solid", c = (a ? t.hs_color : i.hs_color) ?? i.hs_color, l = Ce(c) ? c : [0, 0], u = (a ? t.brightness : i.brightness) ?? i.brightness, d = typeof u == "number" && Number.isFinite(u) ? Math.max(0, Math.min(255, u)) : 255, f = s === "Solid" ? J.find((e) => e.hs && be(e.hs, l)) : J.find((e) => e.effect === s);
	return {
		exists: !0,
		lastCommand: r,
		blocked: e.state === "unavailable",
		state: e.state,
		isOn: a,
		effect: s,
		hs: l,
		level: Math.max(1, Math.round(d / 255 * 100)),
		preset: f?.id || null,
		name: f?.name || (s === "Solid" ? "Custom color" : s),
		hex: q(l, d / 255 * 100),
		error: typeof t.last_command_error == "string" && t.last_command_error || null,
		supportsPattern: Array.isArray(t.effect_list) && t.effect_list.includes("Christmas Red & White")
	};
}
// frontend/src/domain/saved-presets.ts
function we(e) {
	return Array.isArray(e) ? e.filter((e) => !(!e || typeof e != "object" || typeof e.id != "string" || !e.id || typeof e.name != "string" || !e.name.trim() || e.name.length > 60 || !["Solid", "Christmas Red & White"].includes(e.effect) || e.brightness != null && (!Number.isInteger(e.brightness) || e.brightness < 1 || e.brightness > 255) || e.effect === "Solid" && (!Array.isArray(e.hs_color) || e.hs_color.length !== 2 || !e.hs_color.every((e) => typeof e == "number" && Number.isFinite(e)) || e.hs_color[0] < 0 || e.hs_color[0] > 360 || e.hs_color[1] < 0 || e.hs_color[1] > 100))) : [];
}
// node_modules/lit-html/directive.js
var X = {
	ATTRIBUTE: 1,
	CHILD: 2,
	PROPERTY: 3,
	BOOLEAN_ATTRIBUTE: 4,
	EVENT: 5,
	ELEMENT: 6
}, Te = (e) => (...t) => ({
	_$litDirective$: e,
	values: t
}), Ee = class {
	constructor(e) {}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AT(e, t, n) {
		this._$Ct = e, this._$AM = t, this._$Ci = n;
	}
	_$AS(e, t) {
		return this.update(e, t);
	}
	update(e, t) {
		return this.render(...t);
	}
}, { I: De } = ge, Oe = (e) => e.strings === void 0, ke = {}, Ae = (e, t = ke) => e._$AH = t, Z = Te(class extends Ee {
	constructor(e) {
		if (super(e), e.type !== X.PROPERTY && e.type !== X.ATTRIBUTE && e.type !== X.BOOLEAN_ATTRIBUTE) throw Error("The `live` directive is not allowed on child or event bindings");
		if (!Oe(e)) throw Error("`live` bindings can only contain a single expression");
	}
	render(e) {
		return e;
	}
	update(e, [t]) {
		if (t === P || t === F) return t;
		let n = e.element, r = e.name;
		if (e.type === X.PROPERTY) {
			if (t === n[r]) return P;
		} else if (e.type === X.BOOLEAN_ATTRIBUTE) {
			if (!!t === n.hasAttribute(r)) return P;
		} else if (e.type === X.ATTRIBUTE && n.getAttribute(r) === t + "") return P;
		return Ae(e), t;
	}
}), je = "M12,2L1,21H23M12,6L19.53,19H4.47M11,10V14H13V10M11,16V18H13V16", Me = "M12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22C6.47,22 2,17.5 2,12A10,10 0 0,1 12,2M12.5,7V12.25L17,14.92L16.25,16.15L11,13V7H12.5Z", Ne = "M12,2A7,7 0 0,1 19,9C19,11.38 17.81,13.47 16,14.74V17A1,1 0 0,1 15,18H9A1,1 0 0,1 8,17V14.74C6.19,13.47 5,11.38 5,9A7,7 0 0,1 12,2M9,21V20H15V21A1,1 0 0,1 14,22H10A1,1 0 0,1 9,21M12,4A5,5 0 0,0 7,9C7,11.05 8.23,12.81 10,13.58V16H14V13.58C15.77,12.81 17,11.05 17,9A5,5 0 0,0 12,4Z", Pe = "M12,22A10,10 0 0,1 2,12A10,10 0 0,1 12,2C17.5,2 22,6 22,11A6,6 0 0,1 16,17H14.2C13.9,17 13.7,17.2 13.7,17.5C13.7,17.6 13.8,17.7 13.8,17.8C14.2,18.3 14.4,18.9 14.4,19.5C14.5,20.9 13.4,22 12,22M12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20C12.3,20 12.5,19.8 12.5,19.5C12.5,19.3 12.4,19.2 12.4,19.1C12,18.6 11.8,18.1 11.8,17.5C11.8,16.1 12.9,15 14.3,15H16A4,4 0 0,0 20,11C20,7.1 16.4,4 12,4M6.5,10C7.3,10 8,10.7 8,11.5C8,12.3 7.3,13 6.5,13C5.7,13 5,12.3 5,11.5C5,10.7 5.7,10 6.5,10M9.5,6C10.3,6 11,6.7 11,7.5C11,8.3 10.3,9 9.5,9C8.7,9 8,8.3 8,7.5C8,6.7 8.7,6 9.5,6M14.5,6C15.3,6 16,6.7 16,7.5C16,8.3 15.3,9 14.5,9C13.7,9 13,8.3 13,7.5C13,6.7 13.7,6 14.5,6M17.5,10C18.3,10 19,10.7 19,11.5C19,12.3 18.3,13 17.5,13C16.7,13 16,12.3 16,11.5C16,10.7 16.7,10 17.5,10Z", Fe = "M16.56,5.44L15.11,6.89C16.84,7.94 18,9.83 18,12A6,6 0 0,1 12,18A6,6 0 0,1 6,12C6,9.83 7.16,7.94 8.88,6.88L7.44,5.44C5.36,6.88 4,9.28 4,12A8,8 0 0,0 12,20A8,8 0 0,0 20,12C20,9.28 18.64,6.88 16.56,5.44M13,3H11V13H13", Ie = ":host{color:var(--primary-text-color,#212121);--hf-accent:var(--primary-color,#03a9f4);--hf-muted:var(--secondary-text-color,#656565);--hf-line:var(--divider-color,#dedede);font-family:var(--paper-font-body1_-_font-family,Roboto, Arial, sans-serif);display:block}*{box-sizing:border-box}:host{padding:20px}[hidden]{display:none!important}button,input{font:inherit}button{cursor:pointer;touch-action:manipulation}button:disabled,input:disabled{cursor:default;opacity:.4}button:focus-visible,input:focus-visible{outline:2px solid var(--hf-accent);outline-offset:3px}.heading{align-items:center;gap:12px;margin-bottom:22px;display:flex}.bulb{color:var(--state-light-active-color,#d49b00);width:26px;height:26px}.identity{flex:1;min-width:0}h2{overflow-wrap:anywhere;margin:0 0 4px;font-size:17px;font-weight:500;line-height:1.4}.status{color:var(--hf-muted);font-size:13px;line-height:1.5}.power{width:46px;height:46px;color:var(--hf-muted);background:var(--secondary-background-color,#f0f1f3);border:0;border-radius:50%;flex-shrink:0;place-items:center;display:grid}.power[aria-pressed=true]{color:var(--hf-accent);background:color-mix(in srgb, var(--hf-accent) 14%, transparent)}.brightness-header{justify-content:space-between;align-items:center;gap:12px;font-size:14px;display:flex}output{font-variant-numeric:tabular-nums;color:var(--hf-muted)}input[type=range]{width:100%;height:42px;accent-color:var(--hf-accent);margin:0 0 14px}h3{margin:0 0 14px;font-size:14px;font-weight:500;line-height:1.5}.custom{border:1px solid var(--hf-line);cursor:pointer;border-radius:10px;align-items:center;gap:10px;min-height:50px;padding:9px 12px;font-size:14px;display:flex}.custom>span{flex:1}input[type=color]{border:1px solid var(--hf-line);background:var(--card-background-color,#fff);cursor:pointer;border-radius:6px;width:44px;height:36px;padding:2px}.footer{color:var(--hf-muted);align-items:center;gap:8px;margin-top:16px;font-size:12px;line-height:1.6;display:flex}.footer svg{width:17px;height:17px}.error{background:color-mix(in srgb, var(--error-color,#db4437) 12%, transparent);color:var(--error-color,#db4437);border-radius:9px;align-items:center;gap:8px;margin-top:14px;padding:10px 12px;font-size:13px;line-height:1.5;display:flex}.error>span{overflow-wrap:anywhere;flex:1;min-width:0}.error svg{width:20px;height:20px}.retry{color:inherit;background:0 0;border:0;min-height:44px;padding:0 4px;font-weight:500}.details{min-height:44px;color:var(--hf-accent);background:0 0;border:0;margin:12px auto -4px;padding:8px 12px;font-size:13px;display:block}.command-diagnostics{color:var(--secondary-text-color,#666);overflow-wrap:anywhere;margin-top:16px;font-size:13px}.command-diagnostics summary{cursor:pointer;padding-block:10px}.command-diagnostics p{margin:6px 0}@media (max-width:350px){:host{padding:16px}.heading{gap:8px}}hf-color-swatches{margin-bottom:20px}svg{fill:currentColor;flex-shrink:0;width:24px;height:24px}", Le = class extends K {
	static properties = {
		selected: { attribute: !1 },
		disabled: { type: Boolean },
		supportsPattern: { type: Boolean }
	};
	static styles = o`
    :host {
      display: block;
    }
    .swatches {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 12px 10px;
      justify-items: center;
    }
    button {
      box-sizing: border-box;
      width: min(100%, 58px);
      aspect-ratio: 1;
      min-height: 44px;
      border: 2px solid transparent;
      padding: 5px;
      border-radius: 50%;
      display: grid;
      place-items: center;
      background: transparent;
      cursor: pointer;
      touch-action: manipulation;
    }
    button:disabled {
      opacity: 0.4;
      cursor: default;
    }
    button:focus-visible {
      outline: 2px solid var(--hf-accent);
      outline-offset: 3px;
    }
    span {
      box-sizing: border-box;
      display: block;
      width: 100%;
      aspect-ratio: 1;
      border-radius: 50%;
      border: 1px solid color-mix(in srgb, var(--primary-text-color, #212121) 20%, transparent);
    }
    button[aria-pressed='true'] {
      border-color: var(--hf-accent);
    }
    .striped {
      background: repeating-linear-gradient(110deg, #f00 0 7px, #fff 7px 14px);
    }
  `;
	render() {
		return N`<div class="swatches" role="group" aria-label="Common colors and Christmas pattern">
      ${J.map((e) => N`<button
            type="button"
            data-preset=${e.id}
            aria-label=${e.name}
            aria-pressed=${String(this.selected === e.id)}
            ?disabled=${this.disabled || !(!e.effect || this.supportsPattern)}
            @click=${() => this.dispatchEvent(new CustomEvent("preset-selected", {
			detail: { id: e.id },
			bubbles: !0,
			composed: !0
		}))}
          >
            <span
              class=${e.effect ? "striped" : ""}
              style=${e.color ? `background:${e.color}` : ""}
              aria-hidden="true"
            ></span>
          </button>`)}
    </div>`;
	}
};
customElements.get("hf-color-swatches") || customElements.define("hf-color-swatches", Le);
// frontend/src/components/hello-fairy-controls.ts
var Q = (e, t = "") => N`<svg class=${t} viewBox="0 0 24 24" aria-hidden="true">
    <path d=${e}></path>
  </svg>`, Re = class extends K {
	static properties = {
		model: { attribute: !1 },
		name: { type: String },
		pending: { type: Boolean },
		error: { attribute: !1 },
		canRetry: { type: Boolean },
		footer: { type: String },
		_draftLevel: { state: !0 }
	};
	static styles = a(Ie);
	_intent(e) {
		this.dispatchEvent(new CustomEvent("light-action", {
			detail: e,
			bubbles: !0,
			composed: !0
		}));
	}
	_preset(e) {
		let t = J.find((t) => t.id === e.detail.id);
		t && this._intent(Se(t));
	}
	render() {
		let e = this.model || Y(), t = e.exists ? e.blocked ? "Unavailable" : this.pending ? "Sending command…" : this.error || e.state === "unknown" ? "State unknown" : `${e.isOn ? "On" : "Off"} · ${e.name}` : "Entity not found";
		return N` <div class="heading">
        ${Q(Ne, "bulb")}
        <div class="identity">
          <h2>${this.name || "Hello Fairy"}</h2>
          <div class="status" role="status" aria-live="polite">${t}</div>
        </div>
        <button
          class="power"
          type="button"
          aria-label=${e.isOn || this.pending ? "Turn light off" : "Turn light on"}
          aria-pressed=${String(e.isOn)}
          ?disabled=${e.blocked}
          @click=${() => this._intent({
			service: e.isOn || this.pending ? "turn_off" : "turn_on",
			data: {}
		})}
        >
          ${Q(Fe)}
        </button>
      </div>
      <div class="brightness-header">
        <label for="level">Brightness</label
        ><output for="level">${this._draftLevel ?? e.level}%</output>
      </div>
      <input
        id="level"
        type="range"
        min="1"
        max="100"
        step="1"
        .value=${Z(String(this._draftLevel ?? e.level))}
        ?disabled=${e.blocked}
        @input=${(e) => {
			this._draftLevel = Number(e.target.value);
		}}
        @change=${(e) => {
			this._draftLevel = void 0, this._intent({
				service: "turn_on",
				data: { brightness_pct: Number(e.target.value) }
			});
		}}
        @blur=${() => {
			this._draftLevel = void 0;
		}}
      />
      <h3>Colors &amp; patterns</h3>
      <hf-color-swatches
        .selected=${e.state === "unknown" || this.error ? null : e.preset}
        .disabled=${e.blocked}
        .supportsPattern=${e.supportsPattern}
        @preset-selected=${this._preset}
      ></hf-color-swatches>
      <label class="custom" for="custom-color"
        >${Q(Pe)}<span>Custom color</span>
        <input
          id="custom-color"
          type="color"
          .value=${Z(e.hex)}
          aria-label="Choose a custom light color"
          ?disabled=${e.blocked}
          @change=${(e) => this._intent(ye(e.target.value))}
      /></label>
      <slot name="saved-presets"></slot>
      <div class="footer" ?hidden=${!this.footer}>
        ${Q(Me)}<span>${this.footer}</span>
      </div>
      ${e.lastCommand ? N`<details class="command-diagnostics">
              <summary>
                Last command:
                ${e.lastCommand.result === "completed" ? "transmitted" : e.lastCommand.result}
              </summary>
              <p>
                ${e.lastCommand.action === "turn_off" ? "Turn off" : "Turn on / adjust"} ·
                <time datetime=${e.lastCommand.finishedAt || e.lastCommand.startedAt}
                  >${new Date(e.lastCommand.finishedAt || e.lastCommand.startedAt).toLocaleString()}</time
                >
              </p>
              <p>Bluetooth transmission status only. Bulb output is not confirmed.</p>
            </details>` : F}
      <div class="error" role="status" aria-live="polite" ?hidden=${!this.error}>
        ${Q(je)}<span>${this.error ? `Command failed: ${this.error}` : ""}</span>
        <button
          class="retry"
          type="button"
          ?hidden=${!this.canRetry || this.pending}
          @click=${() => this.dispatchEvent(new CustomEvent("retry-command", {
			bubbles: !0,
			composed: !0
		}))}
        >
          Retry
        </button>
      </div>
      <button
        class="details"
        type="button"
        @click=${() => this.dispatchEvent(new CustomEvent("show-details", {
			bubbles: !0,
			composed: !0
		}))}
      >
        More light controls
      </button>`;
	}
};
customElements.get("hf-light-controls") || customElements.define("hf-light-controls", Re);
// frontend/src/components/saved-presets.ts
var ze = class extends K {
	static properties = {
		presets: { attribute: !1 },
		activeId: { attribute: !1 },
		entityKey: { attribute: !1 },
		canSave: { type: Boolean },
		blocked: { type: Boolean },
		execute: { attribute: !1 },
		_mode: { state: !0 },
		_name: { state: !0 },
		_includeBrightness: { state: !0 },
		_busy: { state: !0 },
		_error: { state: !0 },
		_message: { state: !0 }
	};
	_editing = null;
	_sequence = 0;
	_returnFocus = null;
	constructor() {
		super(), this.presets = [], this._mode = null, this._name = "", this._includeBrightness = !0, this._busy = !1, this._error = "", this._message = "";
	}
	static styles = o`
    :host {
      display: block;
      margin: 20px 0;
      color: var(--primary-text-color, #212121);
      font: inherit;
    }
    * {
      box-sizing: border-box;
    }
    button,
    input {
      font: inherit;
    }
    button {
      cursor: pointer;
      color: inherit;
    }
    button:disabled {
      cursor: default;
      opacity: 0.45;
    }
    h3 {
      margin: 0;
      font-size: 15px;
      font-weight: 500;
    }
    .heading,
    .row,
    .actions {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .heading {
      justify-content: space-between;
      flex-wrap: wrap;
      margin-bottom: 8px;
    }
    .text-button {
      min-height: 44px;
      border: 0;
      background: transparent;
      color: var(--primary-color, #03a9f4);
      padding: 4px 6px;
    }
    .row {
      border-radius: 10px;
      padding: 2px 6px;
    }
    .row.selected {
      background: var(--secondary-background-color, #f5f5f5);
    }
    .apply {
      flex: 1;
      min-width: 0;
      text-align: left;
      display: flex;
      gap: 12px;
      align-items: center;
      min-height: 60px;
      padding: 8px 0;
      background: transparent;
      border: 0;
    }
    .preview {
      width: 34px;
      height: 34px;
      flex-shrink: 0;
      border-radius: 9px;
      border: 1px solid var(--divider-color, #ddd);
      background: var(--preview);
    }
    .name {
      display: block;
      overflow-wrap: anywhere;
      font-size: 14px;
    }
    .meta,
    .empty,
    .message {
      display: block;
      font-size: 12px;
      color: var(--secondary-text-color, #666);
    }
    .meta {
      margin-top: 3px;
    }
    .menu {
      min-width: 44px;
      min-height: 44px;
      background: transparent;
      border: 0;
    }
    .error {
      color: var(--error-color, #db4437);
      font-size: 13px;
      overflow-wrap: anywhere;
    }
    .message {
      margin: 8px 0 0;
    }
    dialog {
      width: 380px;
      max-width: calc(100vw - 32px);
      max-height: calc(100dvh - 48px);
      overflow: auto;
      padding: 24px;
      border: 1px solid var(--divider-color, #ddd);
      border-radius: 16px;
      background: var(--card-background-color, #fff);
      color: var(--primary-text-color, #212121);
    }
    dialog::backdrop {
      background: rgba(0, 0, 0, 0.45);
    }
    dialog h3 {
      font-size: 20px;
      margin-bottom: 20px;
    }
    dialog p {
      font-size: 14px;
      overflow-wrap: anywhere;
    }
    label {
      display: block;
      font-size: 14px;
    }
    input[type='text'] {
      width: 100%;
      min-height: 44px;
      margin: 8px 0 16px;
      padding: 10px 12px;
      border: 1px solid var(--divider-color, #ddd);
      border-radius: 8px;
      background: var(--card-background-color, #fff);
      color: inherit;
    }
    .check {
      display: flex;
      align-items: center;
      gap: 10px;
      min-height: 44px;
    }
    input[type='checkbox'] {
      accent-color: var(--primary-color, #03a9f4);
    }
    .actions {
      justify-content: flex-end;
      flex-wrap: wrap;
      margin-top: 20px;
    }
    .button {
      min-height: 44px;
      border: 1px solid var(--divider-color, #ddd);
      border-radius: 24px;
      padding: 8px 16px;
      background: transparent;
    }
    .primary {
      background: var(--primary-color, #03a9f4);
      color: var(--text-primary-color, #fff);
      border-color: transparent;
    }
    .danger {
      color: var(--error-color, #db4437);
    }
    .manage {
      display: block;
      width: 100%;
      min-height: 48px;
      text-align: left;
      border: 0;
      border-bottom: 1px solid var(--divider-color, #ddd);
      background: transparent;
    }
  `;
	willUpdate(e) {
		e.has("entityKey") && (this._sequence++, this._mode = null, this._editing = null, this._busy = !1, this._error = "", this._message = "");
	}
	updated(e) {
		let t = this.shadowRoot?.querySelector("dialog");
		this._mode && t && !t.open ? (t.showModal(), (t.querySelector("input") || t.querySelector("button"))?.focus()) : !this._mode && t?.open && t.close(), this._mode && e.has("_mode") && (t?.querySelector("input") || t?.querySelector("button"))?.focus();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._sequence++;
	}
	_open(e, t = null) {
		this._returnFocus = this.shadowRoot?.activeElement, this._editing = t, this._mode = e, this._name = e === "rename" ? t.name : "", this._includeBrightness = !0, this._error = "", this._message = "";
	}
	_close() {
		this._busy || (this._mode = null, this._error = "", this.shadowRoot?.querySelector("dialog")?.close(), this._returnFocus?.focus());
	}
	async _run(e, t) {
		if (this._busy || this.blocked || !this.execute) return;
		let n = ++this._sequence;
		this._busy = !0, this._error = "", this._message = "";
		try {
			if (await this.execute(e), n !== this._sequence) return;
			this._mode = null, this._message = t, this.shadowRoot?.querySelector("dialog")?.close(), this._returnFocus?.focus();
		} catch (e) {
			n === this._sequence && (this._error = e instanceof Error ? e.message : String(e));
		} finally {
			n === this._sequence && (this._busy = !1);
		}
	}
	_submit(e) {
		e.preventDefault();
		let t = this._name.trim();
		!t || t.length > 60 ? this._error = "Enter a name of 1–60 characters." : this.presets.some((e) => e.name.toLocaleLowerCase() === t.toLocaleLowerCase() && e.id !== this._editing?.id) ? this._error = "A preset with that name already exists." : this._run(this._mode === "rename" ? {
			service: "rename_preset",
			data: {
				preset_id: this._editing.id,
				name: t
			}
		} : {
			service: "save_preset",
			data: {
				name: t,
				include_brightness: this._includeBrightness
			}
		}, "Preset saved · Lights unchanged");
	}
	_dialog() {
		let e = this._mode, t = this._editing, n = e === "save" || e === "rename", r = !t || this.presets.some((e) => e.id === t.id);
		return N`<dialog
      @cancel=${(e) => {
			e.preventDefault(), this._close();
		}}
      aria-labelledby="preset-title"
    >
      <h3 id="preset-title">
        ${e === "save" ? "Save preset" : e === "rename" ? "Rename preset" : e === "delete" ? "Delete preset?" : e === "replace" ? "Replace preset settings?" : t?.name}
      </h3>
      ${n ? N`<form @submit=${this._submit}>
              <label for="preset-name">Name</label
              ><input
                id="preset-name"
                type="text"
                maxlength="60"
                required
                .value=${Z(this._name)}
                ?disabled=${this._busy}
                @input=${(e) => {
			this._name = e.target.value;
		}}
              />
              ${e === "save" ? this._brightnessCheck() : F}
              <p class="error" role="alert">${this._error}</p>
              <div class="actions">
                <button class="button" type="button" ?disabled=${this._busy} @click=${this._close}>
                  Cancel</button
                ><button
                  class="button primary"
                  type="submit"
                  ?disabled=${this._busy || this.blocked || !r || e === "save" && !this.canSave}
                >
                  ${this._busy ? "Saving…" : e === "save" ? "Save" : "Rename"}
                </button>
              </div>
            </form>` : e === "manage" ? N`
                <button
                  class="manage"
                  ?disabled=${this._busy || !r}
                  @click=${() => {
			this._mode = "rename", this._name = t.name;
		}}
                >
                  Rename
                </button>
                <button
                  class="manage"
                  ?disabled=${this._busy || !this.canSave || !r}
                  @click=${() => {
			this._mode = "replace";
		}}
                >
                  Replace with current settings
                </button>
                <button
                  class="manage danger"
                  ?disabled=${this._busy || !r}
                  @click=${() => {
			this._mode = "delete";
		}}
                >
                  Delete preset
                </button>
                <div class="actions">
                  <button class="button" @click=${this._close}>Done</button>
                </div>
              ` : N`<p>${t?.name}</p>
                <p>
                  ${e === "delete" ? "The lights will keep their current settings. Actions using this preset ID will need updating." : "The name and ID stay the same. Automations using this preset will use the new settings."}
                </p>
                ${e === "replace" ? this._brightnessCheck() : F}
                <p class="error" role="alert">${this._error}</p>
                <div class="actions">
                  <button class="button" ?disabled=${this._busy} @click=${this._close}>
                    Cancel</button
                  ><button
                    class=${`button ${e === "delete" ? "danger" : "primary"}`}
                    ?disabled=${this._busy || this.blocked || !r || e === "replace" && !this.canSave}
                    @click=${() => void this._run({
			service: e === "delete" ? "delete_preset" : "replace_preset",
			data: {
				preset_id: t.id,
				...e === "replace" ? { include_brightness: this._includeBrightness } : {}
			}
		}, e === "delete" ? "Preset deleted · Lights unchanged" : "Preset settings replaced · Lights unchanged")}
                  >
                    ${this._busy ? "Saving…" : e === "delete" ? "Delete" : "Replace"}
                  </button>
                </div>`}
      ${r ? F : N`<p class="error" role="alert">This preset was deleted in another client.</p>`}
    </dialog>`;
	}
	_brightnessCheck() {
		return N`<label class="check"
      ><input
        type="checkbox"
        .checked=${Z(this._includeBrightness)}
        ?disabled=${this._busy}
        @change=${(e) => {
			this._includeBrightness = e.target.checked;
		}}
      />Include brightness</label
    >`;
	}
	render() {
		return N`<div class="heading">
        <h3>Saved presets</h3>
        <button
          class="text-button save"
          ?disabled=${!this.canSave || this._busy}
          @click=${() => this._open("save")}
        >
          ＋ Save current
        </button>
      </div>
      ${this.presets.length ? this.presets.map((e) => N`<div class=${`row ${e.id === this.activeId ? "selected" : ""}`}>
                  <button
                    class="apply"
                    aria-label=${`Apply ${e.name}`}
                    aria-pressed=${String(e.id === this.activeId)}
                    ?disabled=${this.blocked || this._busy}
                    @click=${() => void this._run({
			service: "apply_preset",
			data: { preset_id: e.id }
		}, "Preset applied")}
                  >
                    <span
                      class="preview"
                      style=${`--preview:${e.effect === "Solid" ? q(e.hs_color || [0, 0]) : "repeating-linear-gradient(120deg,#df2638 0 8px,#fafafa 8px 16px)"}`}
                    ></span>
                    <span
                      ><span class="name">${e.name}</span
                      ><span class="meta"
                        >${e.effect === "Solid" ? "Color" : "Pattern"} ·
                        ${e.brightness == null ? "Keeps brightness" : Math.round(e.brightness / 255 * 100) + "%"}</span
                      ></span
                    ></button
                  ><button
                    class="menu"
                    aria-label=${`Manage ${e.name}`}
                    ?disabled=${this.blocked || this._busy}
                    @click=${() => this._open("manage", e)}
                  >
                    •••
                  </button>
                </div>`) : N`<p class="empty">Save a color or pattern to use it again.</p>`}
      <p class="message" role="status" aria-live="polite">${this._message}</p>
      ${this._error && !this._mode ? N`<p class="error" role="alert">${this._error}</p>` : F}
      ${this._mode ? this._dialog() : F}`;
	}
};
customElements.get("hf-saved-presets") || customElements.define("hf-saved-presets", ze);
// frontend/src/ha/hello-fairy-card.ts
var Be = "0.3.0", $ = class extends K {
	static properties = {
		hass: { attribute: !1 },
		_config: { state: !0 },
		_pending: { state: !0 },
		_clientError: { state: !0 },
		_failedAction: { state: !0 }
	};
	_sequence = 0;
	static styles = o`
    :host {
      display: block;
    }
    ha-card {
      display: block;
    }
  `;
	setConfig(e) {
		if (typeof e?.entity != "string" || !e.entity.startsWith("light.")) throw Error("Choose a light entity");
		for (let t of [
			"name",
			"theme_entity",
			"schedule_entity",
			"schedule_label"
		]) if (e[t] != null && typeof e[t] != "string") throw Error(`${t} must be text`);
		this._config?.entity !== e.entity && (this._sequence++, this._pending = !1, this._clientError = null, this._failedAction = null), this._config = { ...e };
	}
	getCardSize() {
		return 7;
	}
	getGridOptions() {
		return {
			columns: 12,
			rows: "auto",
			min_columns: 12
		};
	}
	static getStubConfig() {
		return {
			entity: "light.hello_fairy",
			name: "Hello Fairy"
		};
	}
	shouldUpdate(e) {
		if (e.size !== 1 || !e.has("hass") || !this._config) return !0;
		let t = e.get("hass");
		return !t || [
			this._config.entity,
			this._config.theme_entity,
			this._config.schedule_entity
		].some((e) => e && t.states[e] !== this.hass?.states[e]);
	}
	willUpdate(e) {
		if (!e.has("hass") || !this._clientError || this._pending || !this._config) return;
		let t = e.get("hass"), n = this.hass?.states[this._config.entity];
		n && n !== t?.states[this._config.entity] && ["on", "off"].includes(n.state) && !n.attributes.last_command_error && (this._clientError = null, this._failedAction = null);
	}
	render() {
		if (!this.hass || !this._config) return F;
		let e = this.hass.states[this._config.entity], t = Y(e), n = we(e?.attributes.saved_presets), r = n.find((t) => t.id === e?.attributes.active_preset_id);
		r && (t.name = r.name);
		let i = this._config.theme_entity ? this.hass.states[this._config.theme_entity]?.state : void 0, a = this._config.schedule_entity ? this.hass.states[this._config.schedule_entity] : void 0, o = [];
		i && !["unknown", "unavailable"].includes(i) && o.push(`${i} theme`), a && o.push(a.state === "on" ? this._config.schedule_label || "Schedule enabled" : a.state === "off" ? "Schedule paused" : "Schedule unavailable");
		let s = e?.attributes.friendly_name;
		return N`<ha-card
      ><hf-light-controls
        .name=${this._config.name || (typeof s == "string" ? s : "Hello Fairy")}
        .model=${t}
        .pending=${!!this._pending || t.lastCommand?.result === "pending"}
        .error=${this._clientError || t.error}
        .canRetry=${!!this._failedAction}
        .footer=${o.join(" · ")}
        @light-action=${(e) => void this._send(e.detail)}
        @retry-command=${() => {
			this._failedAction && this._send(this._failedAction);
		}}
        @show-details=${() => this.dispatchEvent(new CustomEvent("hass-more-info", {
			detail: { entityId: this._config?.entity },
			bubbles: !0,
			composed: !0
		}))}
        >${Array.isArray(e?.attributes.saved_presets) ? N`<hf-saved-presets
                slot="saved-presets"
                .entityKey=${this._config.entity}
                .presets=${n}
                .activeId=${t.error || t.state === "unknown" ? null : r?.id}
                .blocked=${t.blocked}
                .canSave=${!t.blocked && t.state !== "unknown" && !t.error && !this._pending && t.lastCommand?.result !== "pending"}
                .execute=${(e) => this.hass.callService("hello_fairy", e.service, {
			entity_id: this._config.entity,
			...e.data
		}).then(() => void 0)}
              ></hf-saved-presets>` : F}</hf-light-controls
      ></ha-card
    >`;
	}
	async _send(e) {
		if (!this.hass || !this._config || Y(this.hass.states[this._config.entity]).blocked) return;
		let t = ++this._sequence;
		this._pending = !0, this._clientError = null, this._failedAction = null;
		try {
			await this.hass.callService("light", e.service, {
				entity_id: this._config.entity,
				...e.data
			});
		} catch (n) {
			if (t !== this._sequence) return;
			this._clientError = n instanceof Error ? n.message : String(n), this._failedAction = structuredClone(e);
		} finally {
			t === this._sequence && (this._pending = !1);
		}
	}
};
customElements.get("hello-fairy-card") || customElements.define("hello-fairy-card", $), window.customCards = window.customCards || [], window.customCards.some((e) => e.type === "hello-fairy-card") || window.customCards.push({
	type: "hello-fairy-card",
	name: "Hello Fairy",
	description: "Color swatches, patterns and custom color controls"
});
export { Be as CARD_VERSION, $ as HelloFairyCard };
