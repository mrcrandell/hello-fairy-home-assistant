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
}, _ = (e, t) => !l(e, t), v = {
	attribute: !0,
	type: String,
	converter: g,
	reflect: !1,
	useDefault: !1,
	hasChanged: _
};
Symbol.metadata ??= Symbol("metadata"), p.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
var y = class extends HTMLElement {
	static addInitializer(e) {
		this._$Ei(), (this.l ??= []).push(e);
	}
	static get observedAttributes() {
		return this.finalize(), this._$Eh && [...this._$Eh.keys()];
	}
	static createProperty(e, t = v) {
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
		return this.elementProperties.get(e) ?? v;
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
			if (!1 === r && (i = this[e]), n ??= a.getPropertyOptions(e), !((n.hasChanged ?? _)(i, t) || n.useDefault && n.reflect && i === this._$Ej?.get(e) && !this.hasAttribute(a._$Eu(e, n)))) return;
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
y.elementStyles = [], y.shadowRootOptions = { mode: "open" }, y[h("elementProperties")] = /* @__PURE__ */ new Map(), y[h("finalized")] = /* @__PURE__ */ new Map(), re?.({ ReactiveElement: y }), (p.reactiveElementVersions ??= []).push("2.1.2");
// node_modules/lit-html/lit-html.js
var b = globalThis, x = (e) => e, S = b.trustedTypes, ie = S ? S.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, C = "$lit$", w = `lit$${Math.random().toFixed(9).slice(2)}$`, T = "?" + w, ae = `<${T}>`, E = document, D = () => E.createComment(""), O = (e) => e === null || typeof e != "object" && typeof e != "function", k = Array.isArray, A = (e) => k(e) || typeof e?.[Symbol.iterator] == "function", j = "[ 	\n\f\r]", M = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, oe = /-->/g, se = />/g, N = RegExp(`>|${j}(?:([^\\s"'>=/]+)(${j}*=${j}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`, "g"), ce = /'/g, le = /"/g, ue = /^(?:script|style|textarea|title)$/i, P = ((e) => (t, ...n) => ({
	_$litType$: e,
	strings: t,
	values: n
}))(1), F = Symbol.for("lit-noChange"), I = Symbol.for("lit-nothing"), L = /* @__PURE__ */ new WeakMap(), R = E.createTreeWalker(E, 129);
function z(e, t) {
	if (!k(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
	return ie === void 0 ? t : ie.createHTML(t);
}
var B = (e, t) => {
	let n = e.length - 1, r = [], i, a = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = M;
	for (let t = 0; t < n; t++) {
		let n = e[t], s, c, l = -1, u = 0;
		for (; u < n.length && (o.lastIndex = u, c = o.exec(n), c !== null);) u = o.lastIndex, o === M ? c[1] === "!--" ? o = oe : c[1] === void 0 ? c[2] === void 0 ? c[3] !== void 0 && (o = N) : (ue.test(c[2]) && (i = RegExp("</" + c[2], "g")), o = N) : o = se : o === N ? c[0] === ">" ? (o = i ?? M, l = -1) : c[1] === void 0 ? l = -2 : (l = o.lastIndex - c[2].length, s = c[1], o = c[3] === void 0 ? N : c[3] === "\"" ? le : ce) : o === le || o === ce ? o = N : o === oe || o === se ? o = M : (o = N, i = void 0);
		let d = o === N && e[t + 1].startsWith("/>") ? " " : "";
		a += o === M ? n + ae : l >= 0 ? (r.push(s), n.slice(0, l) + C + n.slice(l) + w + d) : n + w + (l === -2 ? t : d);
	}
	return [z(e, a + (e[n] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), r];
}, V = class e {
	constructor({ strings: t, _$litType$: n }, r) {
		let i;
		this.parts = [];
		let a = 0, o = 0, s = t.length - 1, c = this.parts, [l, u] = B(t, n);
		if (this.el = e.createElement(l, r), R.currentNode = this.el.content, n === 2 || n === 3) {
			let e = this.el.content.firstChild;
			e.replaceWith(...e.childNodes);
		}
		for (; (i = R.nextNode()) !== null && c.length < s;) {
			if (i.nodeType === 1) {
				if (i.hasAttributes()) for (let e of i.getAttributeNames()) if (e.endsWith(C)) {
					let t = u[o++], n = i.getAttribute(e).split(w), r = /([.?@])?(.*)/.exec(t);
					c.push({
						type: 1,
						index: a,
						name: r[2],
						strings: n,
						ctor: r[1] === "." ? K : r[1] === "?" ? de : r[1] === "@" ? fe : G
					}), i.removeAttribute(e);
				} else e.startsWith(w) && (c.push({
					type: 6,
					index: a
				}), i.removeAttribute(e));
				if (ue.test(i.tagName)) {
					let e = i.textContent.split(w), t = e.length - 1;
					if (t > 0) {
						i.textContent = S ? S.emptyScript : "";
						for (let n = 0; n < t; n++) i.append(e[n], D()), R.nextNode(), c.push({
							type: 2,
							index: ++a
						});
						i.append(e[t], D());
					}
				}
			} else if (i.nodeType === 8) {
				if (i.data === T) c.push({
					type: 2,
					index: a
				});
				else {
					let e = -1;
					for (; (e = i.data.indexOf(w, e + 1)) !== -1;) c.push({
						type: 7,
						index: a
					}), e += w.length - 1;
				}
			}
			a++;
		}
	}
	static createElement(e, t) {
		let n = E.createElement("template");
		return n.innerHTML = e, n;
	}
};
function H(e, t, n = e, r) {
	if (t === F) return t;
	let i = r === void 0 ? n._$Cl : n._$Co?.[r], a = O(t) ? void 0 : t._$litDirective$;
	return i?.constructor !== a && (i?._$AO?.(!1), a === void 0 ? i = void 0 : (i = new a(e), i._$AT(e, n, r)), r === void 0 ? n._$Cl = i : (n._$Co ??= [])[r] = i), i !== void 0 && (t = H(e, i._$AS(e, t.values), i, r)), t;
}
var U = class {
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
		let { el: { content: t }, parts: n } = this._$AD, r = (e?.creationScope ?? E).importNode(t, !0);
		R.currentNode = r;
		let i = R.nextNode(), a = 0, o = 0, s = n[0];
		for (; s !== void 0;) {
			if (a === s.index) {
				let t;
				s.type === 2 ? t = new W(i, i.nextSibling, this, e) : s.type === 1 ? t = new s.ctor(i, s.name, s.strings, this, e) : s.type === 6 && (t = new pe(i, this, e)), this._$AV.push(t), s = n[++o];
			}
			a !== s?.index && (i = R.nextNode(), a++);
		}
		return R.currentNode = E, r;
	}
	p(e) {
		let t = 0;
		for (let n of this._$AV) n !== void 0 && (n.strings === void 0 ? n._$AI(e[t]) : (n._$AI(e, n, t), t += n.strings.length - 2)), t++;
	}
}, W = class e {
	get _$AU() {
		return this._$AM?._$AU ?? this._$Cv;
	}
	constructor(e, t, n, r) {
		this.type = 2, this._$AH = I, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = n, this.options = r, this._$Cv = r?.isConnected ?? !0;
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
		e = H(this, e, t), O(e) ? e === I || e == null || e === "" ? (this._$AH !== I && this._$AR(), this._$AH = I) : e !== this._$AH && e !== F && this._(e) : e._$litType$ === void 0 ? e.nodeType === void 0 ? A(e) ? this.k(e) : this._(e) : this.T(e) : this.$(e);
	}
	O(e) {
		return this._$AA.parentNode.insertBefore(e, this._$AB);
	}
	T(e) {
		this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
	}
	_(e) {
		this._$AH !== I && O(this._$AH) ? this._$AA.nextSibling.data = e : this.T(E.createTextNode(e)), this._$AH = e;
	}
	$(e) {
		let { values: t, _$litType$: n } = e, r = typeof n == "number" ? this._$AC(e) : (n.el === void 0 && (n.el = V.createElement(z(n.h, n.h[0]), this.options)), n);
		if (this._$AH?._$AD === r) this._$AH.p(t);
		else {
			let e = new U(r, this), n = e.u(this.options);
			e.p(t), this.T(n), this._$AH = e;
		}
	}
	_$AC(e) {
		let t = L.get(e.strings);
		return t === void 0 && L.set(e.strings, t = new V(e)), t;
	}
	k(t) {
		k(this._$AH) || (this._$AH = [], this._$AR());
		let n = this._$AH, r, i = 0;
		for (let a of t) i === n.length ? n.push(r = new e(this.O(D()), this.O(D()), this, this.options)) : r = n[i], r._$AI(a), i++;
		i < n.length && (this._$AR(r && r._$AB.nextSibling, i), n.length = i);
	}
	_$AR(e = this._$AA.nextSibling, t) {
		for (this._$AP?.(!1, !0, t); e !== this._$AB;) {
			let t = x(e).nextSibling;
			x(e).remove(), e = t;
		}
	}
	setConnected(e) {
		this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
	}
}, G = class {
	get tagName() {
		return this.element.tagName;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	constructor(e, t, n, r, i) {
		this.type = 1, this._$AH = I, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = i, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(/* @__PURE__ */ new String()), this.strings = n) : this._$AH = I;
	}
	_$AI(e, t = this, n, r) {
		let i = this.strings, a = !1;
		if (i === void 0) e = H(this, e, t, 0), a = !O(e) || e !== this._$AH && e !== F, a && (this._$AH = e);
		else {
			let r = e, o, s;
			for (e = i[0], o = 0; o < i.length - 1; o++) s = H(this, r[n + o], t, o), s === F && (s = this._$AH[o]), a ||= !O(s) || s !== this._$AH[o], s === I ? e = I : e !== I && (e += (s ?? "") + i[o + 1]), this._$AH[o] = s;
		}
		a && !r && this.j(e);
	}
	j(e) {
		e === I ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
	}
}, K = class extends G {
	constructor() {
		super(...arguments), this.type = 3;
	}
	j(e) {
		this.element[this.name] = e === I ? void 0 : e;
	}
}, de = class extends G {
	constructor() {
		super(...arguments), this.type = 4;
	}
	j(e) {
		this.element.toggleAttribute(this.name, !!e && e !== I);
	}
}, fe = class extends G {
	constructor(e, t, n, r, i) {
		super(e, t, n, r, i), this.type = 5;
	}
	_$AI(e, t = this) {
		if ((e = H(this, e, t, 0) ?? I) === F) return;
		let n = this._$AH, r = e === I && n !== I || e.capture !== n.capture || e.once !== n.once || e.passive !== n.passive, i = e !== I && (n === I || r);
		r && this.element.removeEventListener(this.name, this, n), i && this.element.addEventListener(this.name, this, e), this._$AH = e;
	}
	handleEvent(e) {
		typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
	}
}, pe = class {
	constructor(e, t, n) {
		this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = n;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AI(e) {
		H(this, e);
	}
}, me = {
	M: C,
	P: w,
	A: T,
	C: 1,
	L: B,
	R: U,
	D: A,
	V: H,
	I: W,
	H: G,
	N: de,
	U: fe,
	B: K,
	F: pe
};
(0, b.litHtmlPolyfillSupport)?.(V, W), (b.litHtmlVersions ??= []).push("3.3.3");
var he = (e, t, n) => {
	let r = n?.renderBefore ?? t, i = r._$litPart$;
	if (i === void 0) {
		let e = n?.renderBefore ?? null;
		r._$litPart$ = i = new W(t.insertBefore(D(), e), e, void 0, n ?? {});
	}
	return i._$AI(e), i;
}, q = globalThis, J = class extends y {
	constructor() {
		super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
	}
	createRenderRoot() {
		let e = super.createRenderRoot();
		return this.renderOptions.renderBefore ??= e.firstChild, e;
	}
	update(e) {
		let t = this.render();
		this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = he(t, this.renderRoot, this.renderOptions);
	}
	connectedCallback() {
		super.connectedCallback(), this._$Do?.setConnected(!0);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._$Do?.setConnected(!1);
	}
	render() {
		return F;
	}
};
J._$litElement$ = !0, J.finalized = !0, q.litElementHydrateSupport?.({ LitElement: J }), (0, q.litElementPolyfillSupport)?.({ LitElement: J }), (q.litElementVersions ??= []).push("4.2.2");
// frontend/src/domain/colors.ts
function ge(e) {
	if (!/^#[0-9a-f]{6}$/i.test(e)) throw Error("Expected a six-digit color");
	let [t, n, r] = [
		1,
		3,
		5
	].map((t) => parseInt(e.slice(t, t + 2), 16) / 255), i = Math.max(t, n, r), a = i - Math.min(t, n, r), o = 0;
	return a && (o = i === t ? (n - r) / a % 6 : i === n ? (r - t) / a + 2 : (t - n) / a + 4, o = (o * 60 + 360) % 360), [Math.round(o * 10) / 10, i ? Math.round(a / i * 1e3) / 10 : 0];
}
function _e([e, t], n = 100) {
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
function ve(e) {
	let t = ge(e), n = Math.max(...[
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
function ye(e, t, n = 1) {
	if (e[1] <= n && t[1] <= n) return !0;
	let r = Math.abs(e[0] - t[0]) % 360;
	return Math.min(r, 360 - r) <= n && Math.abs(e[1] - t[1]) <= n;
}
// frontend/src/domain/presets.ts
var be = "Christmas Red & White", Y = Object.freeze([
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
		name: be,
		effect: be
	}
].map((e) => Object.freeze({
	...e,
	color: e.hs ? _e(e.hs) : void 0
})));
function xe(e) {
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
function Se(e) {
	return Array.isArray(e) && e.length === 2 && e.every((e) => typeof e == "number" && Number.isFinite(e)) && e[0] >= 0 && e[0] <= 360 && e[1] >= 0 && e[1] <= 100;
}
function X(e) {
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
	} : void 0, i = t.remembered_state && typeof t.remembered_state == "object" ? t.remembered_state : {}, a = e.state === "on", o = (a ? t.effect : i.effect) ?? i.effect, s = typeof o == "string" && o ? o : "Solid", c = (a ? t.hs_color : i.hs_color) ?? i.hs_color, l = Se(c) ? c : [0, 0], u = (a ? t.brightness : i.brightness) ?? i.brightness, d = typeof u == "number" && Number.isFinite(u) ? Math.max(0, Math.min(255, u)) : 255, f = s === "Solid" ? Y.find((e) => e.hs && ye(e.hs, l)) : Y.find((e) => e.effect === s);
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
		hex: _e(l, d / 255 * 100),
		error: typeof t.last_command_error == "string" && t.last_command_error || null,
		supportsPattern: Array.isArray(t.effect_list) && t.effect_list.includes("Christmas Red & White")
	};
}
// node_modules/lit-html/directive.js
var Z = {
	ATTRIBUTE: 1,
	CHILD: 2,
	PROPERTY: 3,
	BOOLEAN_ATTRIBUTE: 4,
	EVENT: 5,
	ELEMENT: 6
}, Ce = (e) => (...t) => ({
	_$litDirective$: e,
	values: t
}), we = class {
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
}, { I: Te } = me, Ee = (e) => e.strings === void 0, De = {}, Oe = (e, t = De) => e._$AH = t, ke = Ce(class extends we {
	constructor(e) {
		if (super(e), e.type !== Z.PROPERTY && e.type !== Z.ATTRIBUTE && e.type !== Z.BOOLEAN_ATTRIBUTE) throw Error("The `live` directive is not allowed on child or event bindings");
		if (!Ee(e)) throw Error("`live` bindings can only contain a single expression");
	}
	render(e) {
		return e;
	}
	update(e, [t]) {
		if (t === F || t === I) return t;
		let n = e.element, r = e.name;
		if (e.type === Z.PROPERTY) {
			if (t === n[r]) return F;
		} else if (e.type === Z.BOOLEAN_ATTRIBUTE) {
			if (!!t === n.hasAttribute(r)) return F;
		} else if (e.type === Z.ATTRIBUTE && n.getAttribute(r) === t + "") return F;
		return Oe(e), t;
	}
}), Ae = "M12,2L1,21H23M12,6L19.53,19H4.47M11,10V14H13V10M11,16V18H13V16", je = "M12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22C6.47,22 2,17.5 2,12A10,10 0 0,1 12,2M12.5,7V12.25L17,14.92L16.25,16.15L11,13V7H12.5Z", Me = "M12,2A7,7 0 0,1 19,9C19,11.38 17.81,13.47 16,14.74V17A1,1 0 0,1 15,18H9A1,1 0 0,1 8,17V14.74C6.19,13.47 5,11.38 5,9A7,7 0 0,1 12,2M9,21V20H15V21A1,1 0 0,1 14,22H10A1,1 0 0,1 9,21M12,4A5,5 0 0,0 7,9C7,11.05 8.23,12.81 10,13.58V16H14V13.58C15.77,12.81 17,11.05 17,9A5,5 0 0,0 12,4Z", Ne = "M12,22A10,10 0 0,1 2,12A10,10 0 0,1 12,2C17.5,2 22,6 22,11A6,6 0 0,1 16,17H14.2C13.9,17 13.7,17.2 13.7,17.5C13.7,17.6 13.8,17.7 13.8,17.8C14.2,18.3 14.4,18.9 14.4,19.5C14.5,20.9 13.4,22 12,22M12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20C12.3,20 12.5,19.8 12.5,19.5C12.5,19.3 12.4,19.2 12.4,19.1C12,18.6 11.8,18.1 11.8,17.5C11.8,16.1 12.9,15 14.3,15H16A4,4 0 0,0 20,11C20,7.1 16.4,4 12,4M6.5,10C7.3,10 8,10.7 8,11.5C8,12.3 7.3,13 6.5,13C5.7,13 5,12.3 5,11.5C5,10.7 5.7,10 6.5,10M9.5,6C10.3,6 11,6.7 11,7.5C11,8.3 10.3,9 9.5,9C8.7,9 8,8.3 8,7.5C8,6.7 8.7,6 9.5,6M14.5,6C15.3,6 16,6.7 16,7.5C16,8.3 15.3,9 14.5,9C13.7,9 13,8.3 13,7.5C13,6.7 13.7,6 14.5,6M17.5,10C18.3,10 19,10.7 19,11.5C19,12.3 18.3,13 17.5,13C16.7,13 16,12.3 16,11.5C16,10.7 16.7,10 17.5,10Z", Pe = "M16.56,5.44L15.11,6.89C16.84,7.94 18,9.83 18,12A6,6 0 0,1 12,18A6,6 0 0,1 6,12C6,9.83 7.16,7.94 8.88,6.88L7.44,5.44C5.36,6.88 4,9.28 4,12A8,8 0 0,0 12,20A8,8 0 0,0 20,12C20,9.28 18.64,6.88 16.56,5.44M13,3H11V13H13", Fe = ":host{color:var(--primary-text-color,#212121);--hf-accent:var(--primary-color,#03a9f4);--hf-muted:var(--secondary-text-color,#656565);--hf-line:var(--divider-color,#dedede);font-family:var(--paper-font-body1_-_font-family,Roboto, Arial, sans-serif);display:block}*{box-sizing:border-box}:host{padding:20px}[hidden]{display:none!important}button,input{font:inherit}button{cursor:pointer;touch-action:manipulation}button:disabled,input:disabled{cursor:default;opacity:.4}button:focus-visible,input:focus-visible{outline:2px solid var(--hf-accent);outline-offset:3px}.heading{align-items:center;gap:12px;margin-bottom:22px;display:flex}.bulb{color:var(--state-light-active-color,#d49b00);width:26px;height:26px}.identity{flex:1;min-width:0}h2{overflow-wrap:anywhere;margin:0 0 4px;font-size:17px;font-weight:500;line-height:1.4}.status{color:var(--hf-muted);font-size:13px;line-height:1.5}.power{width:46px;height:46px;color:var(--hf-muted);background:var(--secondary-background-color,#f0f1f3);border:0;border-radius:50%;flex-shrink:0;place-items:center;display:grid}.power[aria-pressed=true]{color:var(--hf-accent);background:color-mix(in srgb, var(--hf-accent) 14%, transparent)}.brightness-header{justify-content:space-between;align-items:center;gap:12px;font-size:14px;display:flex}output{font-variant-numeric:tabular-nums;color:var(--hf-muted)}input[type=range]{width:100%;height:42px;accent-color:var(--hf-accent);margin:0 0 14px}h3{margin:0 0 14px;font-size:14px;font-weight:500;line-height:1.5}.custom{border:1px solid var(--hf-line);cursor:pointer;border-radius:10px;align-items:center;gap:10px;min-height:50px;padding:9px 12px;font-size:14px;display:flex}.custom>span{flex:1}input[type=color]{border:1px solid var(--hf-line);background:var(--card-background-color,#fff);cursor:pointer;border-radius:6px;width:44px;height:36px;padding:2px}.footer{color:var(--hf-muted);align-items:center;gap:8px;margin-top:16px;font-size:12px;line-height:1.6;display:flex}.footer svg{width:17px;height:17px}.error{background:color-mix(in srgb, var(--error-color,#db4437) 12%, transparent);color:var(--error-color,#db4437);border-radius:9px;align-items:center;gap:8px;margin-top:14px;padding:10px 12px;font-size:13px;line-height:1.5;display:flex}.error>span{overflow-wrap:anywhere;flex:1;min-width:0}.error svg{width:20px;height:20px}.retry{color:inherit;background:0 0;border:0;min-height:44px;padding:0 4px;font-weight:500}.details{min-height:44px;color:var(--hf-accent);background:0 0;border:0;margin:12px auto -4px;padding:8px 12px;font-size:13px;display:block}.command-diagnostics{color:var(--secondary-text-color,#666);overflow-wrap:anywhere;margin-top:16px;font-size:13px}.command-diagnostics summary{cursor:pointer;padding-block:10px}.command-diagnostics p{margin:6px 0}@media (max-width:350px){:host{padding:16px}.heading{gap:8px}}hf-color-swatches{margin-bottom:20px}svg{fill:currentColor;flex-shrink:0;width:24px;height:24px}", Ie = class extends J {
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
		return P`<div class="swatches" role="group" aria-label="Common colors and Christmas pattern">
      ${Y.map((e) => P`<button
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
customElements.get("hf-color-swatches") || customElements.define("hf-color-swatches", Ie);
// frontend/src/components/hello-fairy-controls.ts
var Q = (e, t = "") => P`<svg class=${t} viewBox="0 0 24 24" aria-hidden="true">
    <path d=${e}></path>
  </svg>`, Le = class extends J {
	static properties = {
		model: { attribute: !1 },
		name: { type: String },
		pending: { type: Boolean },
		error: { attribute: !1 },
		canRetry: { type: Boolean },
		footer: { type: String },
		_draftLevel: { state: !0 }
	};
	static styles = a(Fe);
	_intent(e) {
		this.dispatchEvent(new CustomEvent("light-action", {
			detail: e,
			bubbles: !0,
			composed: !0
		}));
	}
	_preset(e) {
		let t = Y.find((t) => t.id === e.detail.id);
		t && this._intent(xe(t));
	}
	render() {
		let e = this.model || X(), t = e.exists ? e.blocked ? "Unavailable" : this.pending ? "Sending command…" : this.error || e.state === "unknown" ? "State unknown" : `${e.isOn ? "On" : "Off"} · ${e.name}` : "Entity not found";
		return P` <div class="heading">
        ${Q(Me, "bulb")}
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
          ${Q(Pe)}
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
        .value=${ke(String(this._draftLevel ?? e.level))}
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
        >${Q(Ne)}<span>Custom color</span>
        <input
          id="custom-color"
          type="color"
          .value=${ke(e.hex)}
          aria-label="Choose a custom light color"
          ?disabled=${e.blocked}
          @change=${(e) => this._intent(ve(e.target.value))}
      /></label>
      <div class="footer" ?hidden=${!this.footer}>
        ${Q(je)}<span>${this.footer}</span>
      </div>
      ${e.lastCommand ? P`<details class="command-diagnostics">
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
            </details>` : I}
      <div class="error" role="status" aria-live="polite" ?hidden=${!this.error}>
        ${Q(Ae)}<span>${this.error ? `Command failed: ${this.error}` : ""}</span>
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
customElements.get("hf-light-controls") || customElements.define("hf-light-controls", Le);
// frontend/src/ha/hello-fairy-card.ts
var Re = "0.2.1", $ = class extends J {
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
		if (!this.hass || !this._config) return I;
		let e = this.hass.states[this._config.entity], t = X(e), n = this._config.theme_entity ? this.hass.states[this._config.theme_entity]?.state : void 0, r = this._config.schedule_entity ? this.hass.states[this._config.schedule_entity] : void 0, i = [];
		n && !["unknown", "unavailable"].includes(n) && i.push(`${n} theme`), r && i.push(r.state === "on" ? this._config.schedule_label || "Schedule enabled" : r.state === "off" ? "Schedule paused" : "Schedule unavailable");
		let a = e?.attributes.friendly_name;
		return P`<ha-card
      ><hf-light-controls
        .name=${this._config.name || (typeof a == "string" ? a : "Hello Fairy")}
        .model=${t}
        .pending=${!!this._pending || t.lastCommand?.result === "pending"}
        .error=${this._clientError || t.error}
        .canRetry=${!!this._failedAction}
        .footer=${i.join(" · ")}
        @light-action=${(e) => void this._send(e.detail)}
        @retry-command=${() => {
			this._failedAction && this._send(this._failedAction);
		}}
        @show-details=${() => this.dispatchEvent(new CustomEvent("hass-more-info", {
			detail: { entityId: this._config?.entity },
			bubbles: !0,
			composed: !0
		}))}
      ></hf-light-controls
    ></ha-card>`;
	}
	async _send(e) {
		if (!this.hass || !this._config || X(this.hass.states[this._config.entity]).blocked) return;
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
export { Re as CARD_VERSION, $ as HelloFairyCard };
