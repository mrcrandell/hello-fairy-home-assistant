// frontend/src/domain/errors.ts
function e(e, t = "Command failed") {
	if (typeof e == "string" && e.trim()) return e;
	if (e && typeof e == "object") {
		let { message: t, code: n } = e;
		if (typeof t == "string" && t.trim()) return t;
		if (typeof n == "string" && n.trim()) return n;
	}
	return t;
}
// node_modules/@lit/reactive-element/css-tag.js
var t = globalThis, n = t.ShadowRoot && (t.ShadyCSS === void 0 || t.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, r = Symbol(), i = /* @__PURE__ */ new WeakMap(), a = class {
	constructor(e, t, n) {
		if (this._$cssResult$ = !0, n !== r) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
		this.cssText = e, this.t = t;
	}
	get styleSheet() {
		let e = this.o, t = this.t;
		if (n && e === void 0) {
			let n = t !== void 0 && t.length === 1;
			n && (e = i.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), n && i.set(t, e));
		}
		return e;
	}
	toString() {
		return this.cssText;
	}
}, o = (e) => new a(typeof e == "string" ? e : e + "", void 0, r), s = (e, ...t) => new a(e.length === 1 ? e[0] : t.reduce((t, n, r) => t + ((e) => {
	if (!0 === e._$cssResult$) return e.cssText;
	if (typeof e == "number") return e;
	throw Error("Value passed to 'css' function must be a 'css' function result: " + e + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
})(n) + e[r + 1], e[0]), e, r), c = (e, r) => {
	if (n) e.adoptedStyleSheets = r.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
	else for (let n of r) {
		let r = document.createElement("style"), i = t.litNonce;
		i !== void 0 && r.setAttribute("nonce", i), r.textContent = n.cssText, e.appendChild(r);
	}
}, l = n ? (e) => e : (e) => e instanceof CSSStyleSheet ? ((e) => {
	let t = "";
	for (let n of e.cssRules) t += n.cssText;
	return o(t);
})(e) : e, { is: u, defineProperty: d, getOwnPropertyDescriptor: f, getOwnPropertyNames: p, getOwnPropertySymbols: m, getPrototypeOf: h } = Object, g = globalThis, ee = g.trustedTypes, te = ee ? ee.emptyScript : "", ne = g.reactiveElementPolyfillSupport, _ = (e, t) => e, re = {
	toAttribute(e, t) {
		switch (t) {
			case Boolean:
				e = e ? te : null;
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
}, ie = (e, t) => !u(e, t), ae = {
	attribute: !0,
	type: String,
	converter: re,
	reflect: !1,
	useDefault: !1,
	hasChanged: ie
};
Symbol.metadata ??= Symbol("metadata"), g.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
var v = class extends HTMLElement {
	static addInitializer(e) {
		this._$Ei(), (this.l ??= []).push(e);
	}
	static get observedAttributes() {
		return this.finalize(), this._$Eh && [...this._$Eh.keys()];
	}
	static createProperty(e, t = ae) {
		if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
			let n = Symbol(), r = this.getPropertyDescriptor(e, n, t);
			r !== void 0 && d(this.prototype, e, r);
		}
	}
	static getPropertyDescriptor(e, t, n) {
		let { get: r, set: i } = f(this.prototype, e) ?? {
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
		return this.elementProperties.get(e) ?? ae;
	}
	static _$Ei() {
		if (this.hasOwnProperty(_("elementProperties"))) return;
		let e = h(this);
		e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
	}
	static finalize() {
		if (this.hasOwnProperty(_("finalized"))) return;
		if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(_("properties"))) {
			let e = this.properties, t = [...p(e), ...m(e)];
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
			for (let e of n) t.unshift(l(e));
		} else e !== void 0 && t.push(l(e));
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
		return c(e, this.constructor.elementStyles), e;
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
			let i = (n.converter?.toAttribute === void 0 ? re : n.converter).toAttribute(t, n.type);
			this._$Em = e, i == null ? this.removeAttribute(r) : this.setAttribute(r, i), this._$Em = null;
		}
	}
	_$AK(e, t) {
		let n = this.constructor, r = n._$Eh.get(e);
		if (r !== void 0 && this._$Em !== r) {
			let e = n.getPropertyOptions(r), i = typeof e.converter == "function" ? { fromAttribute: e.converter } : e.converter?.fromAttribute === void 0 ? re : e.converter;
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
v.elementStyles = [], v.shadowRootOptions = { mode: "open" }, v[_("elementProperties")] = /* @__PURE__ */ new Map(), v[_("finalized")] = /* @__PURE__ */ new Map(), ne?.({ ReactiveElement: v }), (g.reactiveElementVersions ??= []).push("2.1.2");
// node_modules/lit-html/lit-html.js
var oe = globalThis, se = (e) => e, y = oe.trustedTypes, ce = y ? y.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, le = "$lit$", b = `lit$${Math.random().toFixed(9).slice(2)}$`, ue = "?" + b, de = `<${ue}>`, x = document, S = () => x.createComment(""), C = (e) => e === null || typeof e != "object" && typeof e != "function", fe = Array.isArray, pe = (e) => fe(e) || typeof e?.[Symbol.iterator] == "function", me = "[ 	\n\f\r]", w = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, he = /-->/g, ge = />/g, T = RegExp(`>|${me}(?:([^\\s"'>=/]+)(${me}*=${me}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`, "g"), _e = /'/g, ve = /"/g, ye = /^(?:script|style|textarea|title)$/i, be = (e) => (t, ...n) => ({
	_$litType$: e,
	strings: t,
	values: n
}), E = be(1), xe = be(2), D = Symbol.for("lit-noChange"), O = Symbol.for("lit-nothing"), Se = /* @__PURE__ */ new WeakMap(), k = x.createTreeWalker(x, 129);
function Ce(e, t) {
	if (!fe(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
	return ce === void 0 ? t : ce.createHTML(t);
}
var we = (e, t) => {
	let n = e.length - 1, r = [], i, a = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = w;
	for (let t = 0; t < n; t++) {
		let n = e[t], s, c, l = -1, u = 0;
		for (; u < n.length && (o.lastIndex = u, c = o.exec(n), c !== null);) u = o.lastIndex, o === w ? c[1] === "!--" ? o = he : c[1] === void 0 ? c[2] === void 0 ? c[3] !== void 0 && (o = T) : (ye.test(c[2]) && (i = RegExp("</" + c[2], "g")), o = T) : o = ge : o === T ? c[0] === ">" ? (o = i ?? w, l = -1) : c[1] === void 0 ? l = -2 : (l = o.lastIndex - c[2].length, s = c[1], o = c[3] === void 0 ? T : c[3] === "\"" ? ve : _e) : o === ve || o === _e ? o = T : o === he || o === ge ? o = w : (o = T, i = void 0);
		let d = o === T && e[t + 1].startsWith("/>") ? " " : "";
		a += o === w ? n + de : l >= 0 ? (r.push(s), n.slice(0, l) + le + n.slice(l) + b + d) : n + b + (l === -2 ? t : d);
	}
	return [Ce(e, a + (e[n] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), r];
}, Te = class e {
	constructor({ strings: t, _$litType$: n }, r) {
		let i;
		this.parts = [];
		let a = 0, o = 0, s = t.length - 1, c = this.parts, [l, u] = we(t, n);
		if (this.el = e.createElement(l, r), k.currentNode = this.el.content, n === 2 || n === 3) {
			let e = this.el.content.firstChild;
			e.replaceWith(...e.childNodes);
		}
		for (; (i = k.nextNode()) !== null && c.length < s;) {
			if (i.nodeType === 1) {
				if (i.hasAttributes()) for (let e of i.getAttributeNames()) if (e.endsWith(le)) {
					let t = u[o++], n = i.getAttribute(e).split(b), r = /([.?@])?(.*)/.exec(t);
					c.push({
						type: 1,
						index: a,
						name: r[2],
						strings: n,
						ctor: r[1] === "." ? De : r[1] === "?" ? Oe : r[1] === "@" ? ke : M
					}), i.removeAttribute(e);
				} else e.startsWith(b) && (c.push({
					type: 6,
					index: a
				}), i.removeAttribute(e));
				if (ye.test(i.tagName)) {
					let e = i.textContent.split(b), t = e.length - 1;
					if (t > 0) {
						i.textContent = y ? y.emptyScript : "";
						for (let n = 0; n < t; n++) i.append(e[n], S()), k.nextNode(), c.push({
							type: 2,
							index: ++a
						});
						i.append(e[t], S());
					}
				}
			} else if (i.nodeType === 8) {
				if (i.data === ue) c.push({
					type: 2,
					index: a
				});
				else {
					let e = -1;
					for (; (e = i.data.indexOf(b, e + 1)) !== -1;) c.push({
						type: 7,
						index: a
					}), e += b.length - 1;
				}
			}
			a++;
		}
	}
	static createElement(e, t) {
		let n = x.createElement("template");
		return n.innerHTML = e, n;
	}
};
function A(e, t, n = e, r) {
	if (t === D) return t;
	let i = r === void 0 ? n._$Cl : n._$Co?.[r], a = C(t) ? void 0 : t._$litDirective$;
	return i?.constructor !== a && (i?._$AO?.(!1), a === void 0 ? i = void 0 : (i = new a(e), i._$AT(e, n, r)), r === void 0 ? n._$Cl = i : (n._$Co ??= [])[r] = i), i !== void 0 && (t = A(e, i._$AS(e, t.values), i, r)), t;
}
var Ee = class {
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
		let { el: { content: t }, parts: n } = this._$AD, r = (e?.creationScope ?? x).importNode(t, !0);
		k.currentNode = r;
		let i = k.nextNode(), a = 0, o = 0, s = n[0];
		for (; s !== void 0;) {
			if (a === s.index) {
				let t;
				s.type === 2 ? t = new j(i, i.nextSibling, this, e) : s.type === 1 ? t = new s.ctor(i, s.name, s.strings, this, e) : s.type === 6 && (t = new Ae(i, this, e)), this._$AV.push(t), s = n[++o];
			}
			a !== s?.index && (i = k.nextNode(), a++);
		}
		return k.currentNode = x, r;
	}
	p(e) {
		let t = 0;
		for (let n of this._$AV) n !== void 0 && (n.strings === void 0 ? n._$AI(e[t]) : (n._$AI(e, n, t), t += n.strings.length - 2)), t++;
	}
}, j = class e {
	get _$AU() {
		return this._$AM?._$AU ?? this._$Cv;
	}
	constructor(e, t, n, r) {
		this.type = 2, this._$AH = O, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = n, this.options = r, this._$Cv = r?.isConnected ?? !0;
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
		e = A(this, e, t), C(e) ? e === O || e == null || e === "" ? (this._$AH !== O && this._$AR(), this._$AH = O) : e !== this._$AH && e !== D && this._(e) : e._$litType$ === void 0 ? e.nodeType === void 0 ? pe(e) ? this.k(e) : this._(e) : this.T(e) : this.$(e);
	}
	O(e) {
		return this._$AA.parentNode.insertBefore(e, this._$AB);
	}
	T(e) {
		this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
	}
	_(e) {
		this._$AH !== O && C(this._$AH) ? this._$AA.nextSibling.data = e : this.T(x.createTextNode(e)), this._$AH = e;
	}
	$(e) {
		let { values: t, _$litType$: n } = e, r = typeof n == "number" ? this._$AC(e) : (n.el === void 0 && (n.el = Te.createElement(Ce(n.h, n.h[0]), this.options)), n);
		if (this._$AH?._$AD === r) this._$AH.p(t);
		else {
			let e = new Ee(r, this), n = e.u(this.options);
			e.p(t), this.T(n), this._$AH = e;
		}
	}
	_$AC(e) {
		let t = Se.get(e.strings);
		return t === void 0 && Se.set(e.strings, t = new Te(e)), t;
	}
	k(t) {
		fe(this._$AH) || (this._$AH = [], this._$AR());
		let n = this._$AH, r, i = 0;
		for (let a of t) i === n.length ? n.push(r = new e(this.O(S()), this.O(S()), this, this.options)) : r = n[i], r._$AI(a), i++;
		i < n.length && (this._$AR(r && r._$AB.nextSibling, i), n.length = i);
	}
	_$AR(e = this._$AA.nextSibling, t) {
		for (this._$AP?.(!1, !0, t); e !== this._$AB;) {
			let t = se(e).nextSibling;
			se(e).remove(), e = t;
		}
	}
	setConnected(e) {
		this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
	}
}, M = class {
	get tagName() {
		return this.element.tagName;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	constructor(e, t, n, r, i) {
		this.type = 1, this._$AH = O, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = i, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(/* @__PURE__ */ new String()), this.strings = n) : this._$AH = O;
	}
	_$AI(e, t = this, n, r) {
		let i = this.strings, a = !1;
		if (i === void 0) e = A(this, e, t, 0), a = !C(e) || e !== this._$AH && e !== D, a && (this._$AH = e);
		else {
			let r = e, o, s;
			for (e = i[0], o = 0; o < i.length - 1; o++) s = A(this, r[n + o], t, o), s === D && (s = this._$AH[o]), a ||= !C(s) || s !== this._$AH[o], s === O ? e = O : e !== O && (e += (s ?? "") + i[o + 1]), this._$AH[o] = s;
		}
		a && !r && this.j(e);
	}
	j(e) {
		e === O ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
	}
}, De = class extends M {
	constructor() {
		super(...arguments), this.type = 3;
	}
	j(e) {
		this.element[this.name] = e === O ? void 0 : e;
	}
}, Oe = class extends M {
	constructor() {
		super(...arguments), this.type = 4;
	}
	j(e) {
		this.element.toggleAttribute(this.name, !!e && e !== O);
	}
}, ke = class extends M {
	constructor(e, t, n, r, i) {
		super(e, t, n, r, i), this.type = 5;
	}
	_$AI(e, t = this) {
		if ((e = A(this, e, t, 0) ?? O) === D) return;
		let n = this._$AH, r = e === O && n !== O || e.capture !== n.capture || e.once !== n.once || e.passive !== n.passive, i = e !== O && (n === O || r);
		r && this.element.removeEventListener(this.name, this, n), i && this.element.addEventListener(this.name, this, e), this._$AH = e;
	}
	handleEvent(e) {
		typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
	}
}, Ae = class {
	constructor(e, t, n) {
		this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = n;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AI(e) {
		A(this, e);
	}
}, je = {
	M: le,
	P: b,
	A: ue,
	C: 1,
	L: we,
	R: Ee,
	D: pe,
	V: A,
	I: j,
	H: M,
	N: Oe,
	U: ke,
	B: De,
	F: Ae
};
(0, oe.litHtmlPolyfillSupport)?.(Te, j), (oe.litHtmlVersions ??= []).push("3.3.3");
var Me = (e, t, n) => {
	let r = n?.renderBefore ?? t, i = r._$litPart$;
	if (i === void 0) {
		let e = n?.renderBefore ?? null;
		r._$litPart$ = i = new j(t.insertBefore(S(), e), e, void 0, n ?? {});
	}
	return i._$AI(e), i;
}, Ne = globalThis, N = class extends v {
	constructor() {
		super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
	}
	createRenderRoot() {
		let e = super.createRenderRoot();
		return this.renderOptions.renderBefore ??= e.firstChild, e;
	}
	update(e) {
		let t = this.render();
		this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = Me(t, this.renderRoot, this.renderOptions);
	}
	connectedCallback() {
		super.connectedCallback(), this._$Do?.setConnected(!0);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._$Do?.setConnected(!1);
	}
	render() {
		return D;
	}
};
N._$litElement$ = !0, N.finalized = !0, Ne.litElementHydrateSupport?.({ LitElement: N }), (0, Ne.litElementPolyfillSupport)?.({ LitElement: N }), (Ne.litElementVersions ??= []).push("4.2.2");
// frontend/src/domain/colors.ts
function Pe(e) {
	if (!/^#[0-9a-f]{6}$/i.test(e)) throw Error("Expected a six-digit color");
	let [t, n, r] = [
		1,
		3,
		5
	].map((t) => parseInt(e.slice(t, t + 2), 16) / 255), i = Math.max(t, n, r), a = i - Math.min(t, n, r), o = 0;
	return a && (o = i === t ? (n - r) / a % 6 : i === n ? (r - t) / a + 2 : (t - n) / a + 4, o = (o * 60 + 360) % 360), [Math.round(o * 10) / 10, i ? Math.round(a / i * 1e3) / 10 : 0];
}
function P([e, t], n = 100) {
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
function Fe(e) {
	let t = Pe(e), n = Math.max(...[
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
function Ie(e, t, n = 1) {
	if (e[1] <= n && t[1] <= n) return !0;
	let r = Math.abs(e[0] - t[0]) % 360;
	return Math.min(r, 360 - r) <= n && Math.abs(e[1] - t[1]) <= n;
}
// frontend/src/domain/presets.ts
var Le = "Christmas Red & White", F = Object.freeze([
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
		name: Le,
		effect: Le
	}
].map((e) => Object.freeze({
	...e,
	color: e.hs ? P(e.hs) : void 0
})));
function Re(e) {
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
// frontend/src/domain/scene-previews.ts
var I = "#ff1824", L = "#37ff26", R = "#3038ff", z = "#ffffff", B = "#ff6a14", V = "#ffec28", ze = "#30e8ff", H = "#ae27ff", U = [
	I,
	L,
	R,
	V,
	ze,
	H,
	z
], Be = [
	[
		"wipe",
		U,
		"Multicolor wipe"
	],
	[
		"comet",
		U,
		"Color trail"
	],
	[
		"steps",
		U,
		"Flashing colors"
	],
	[
		"breathe",
		U,
		"Fading colors"
	],
	[
		"steps",
		U,
		"Stepped colors"
	],
	[
		"sparkle",
		U,
		"Color sparkles"
	],
	[
		"sparkle",
		[z, H],
		"White with color accents"
	],
	[
		"sparkle",
		[R, H],
		"Blue with color accents"
	],
	[
		"wipe",
		[I, z],
		"Red / white wipe"
	],
	[
		"gradient",
		U,
		"Full-string color fade"
	],
	[
		"comet",
		[
			I,
			L,
			z
		],
		"Red / green / white trail"
	],
	[
		"sparkle",
		[I, z],
		"Red with pale accents"
	],
	[
		"sparkle",
		[L, z],
		"Green with pale accents"
	],
	[
		"sparkle",
		[R, z],
		"Blue with pale accents"
	],
	[
		"wipe",
		[I, H],
		"Red / purple wipe"
	],
	[
		"sparkle",
		[V, z],
		"Yellow with pale accents"
	],
	[
		"breathe",
		U,
		"Breathing colors"
	],
	[
		"comet",
		[I, L],
		"Red / green chase"
	],
	[
		"comet",
		[I, z],
		"Red / white chase"
	],
	[
		"comet",
		[B, H],
		"Orange / purple chase"
	],
	[
		"breathe",
		[z],
		"White fade"
	],
	[
		"comet",
		[
			I,
			V,
			L,
			B,
			R
		],
		"Multicolor chase"
	],
	[
		"gradient",
		[
			I,
			B,
			V,
			L,
			ze,
			R,
			H
		],
		"Rainbow flow"
	],
	[
		"comet",
		U,
		"Short color trail"
	],
	[
		"wipe",
		[R, V],
		"Blue / yellow wipe"
	],
	[
		"sparkle",
		[L, z],
		"Green accents"
	],
	[
		"wipe",
		U,
		"Color blocks"
	],
	[
		"sparkle",
		[B, ...U],
		"Orange with color accents"
	],
	[
		"wipe",
		[H, z],
		"Purple / white wipe"
	],
	[
		"trail",
		[B, I],
		"Orange / red trail"
	],
	[
		"trail",
		[R, z],
		"Blue / white trail"
	],
	[
		"trail",
		[I, L],
		"Red / green trail"
	],
	[
		"trail",
		[B, I],
		"Orange / red sweep"
	],
	[
		"trail",
		[R, z],
		"Blue / white sweep"
	],
	[
		"trail",
		[L, I],
		"Green / red sweep"
	],
	[
		"trail",
		[I, R],
		"Red with blue accents"
	],
	[
		"trail",
		[R, z],
		"Blue with pale accents"
	],
	[
		"trail",
		[L, I],
		"Green with red accents"
	],
	[
		"alternate",
		[
			I,
			z,
			R
		],
		"Red / white / blue"
	],
	[
		"alternate",
		[I, B],
		"Red / orange"
	],
	[
		"alternate",
		[R, z],
		"Blue / white"
	],
	[
		"alternate",
		[I, L],
		"Red / green"
	],
	[
		"trail",
		[z, I],
		"White / red trail"
	],
	[
		"trail",
		[z, R],
		"White / blue trail"
	],
	[
		"trail",
		[I, B],
		"Red / orange trail"
	],
	[
		"trail",
		[ze, z],
		"Cyan / white trail"
	],
	[
		"trail",
		[L, z],
		"Green / white trail"
	],
	[
		"trail",
		[B, z],
		"Orange / white trail"
	],
	[
		"wipe",
		[L, z],
		"Green / white wipe"
	],
	[
		"wipe",
		[I, R],
		"Red / blue wipe"
	],
	[
		"wipe",
		[H, z],
		"Purple / white sweep"
	],
	[
		"wipe",
		[L, z],
		"Green / white sweep"
	],
	[
		"wipe",
		[B, z],
		"Orange / white wipe"
	],
	[
		"wipe",
		[V, z],
		"Gold / white wipe"
	],
	[
		"wipe",
		[I, z],
		"Red / white sweep"
	],
	[
		"sparkle",
		[R],
		"Blue sparkles"
	],
	[
		"sparkle",
		[z],
		"White sparkles"
	],
	[
		"sparkle",
		[B],
		"Orange sparkles"
	]
], W = Object.freeze(Be.map(([e, t, n], r) => Object.freeze({
	id: r + 1,
	motion: e,
	colors: Object.freeze([...t]),
	label: n,
	approximate: !0
})));
function G(e) {
	return typeof e != "string" || !/^Scene (0[1-9]|[1-4]\d|5[0-8])$/.test(e) ? null : Number(e.slice(6));
}
function K(e) {
	if (!Number.isInteger(e) || e < 1 || e > 58) throw Error("Unknown app scene");
	return `Scene ${String(e).padStart(2, "0")}`;
}
var q = (e, t) => (e % t + t) % t, Ve = (e) => [
	parseInt(e.slice(1, 3), 16),
	parseInt(e.slice(3, 5), 16),
	parseInt(e.slice(5, 7), 16)
];
function He(e, t, n = 54, r = 32) {
	if (!Number.isFinite(t) || !Number.isFinite(n) || !Number.isInteger(r) || r < 2 || r > 100) throw Error("Invalid preview clock, speed or bulb count");
	let i = e.colors.map(Ve), a = Math.max(0, t) * (.2 + Math.min(100, Math.max(1, n)) / 100 * 1.5), o = (e) => i[q(Math.floor(e), i.length)];
	return Array.from({ length: r }, (t, n) => {
		let s = o(0), c = 1;
		switch (e.motion) {
			case "wipe":
				s = o(Math.floor(a / 2) + +(n / r < q(a / 2, 1)));
				break;
			case "comet": {
				s = o(n + Math.floor(a / 3));
				let e = q(a * r / 2 - n, r);
				c = e < r * .48 ? 1 - e / (r * .6) : .04;
				break;
			}
			case "steps":
				s = o(a * (e.id === 3 ? 2 : .4));
				break;
			case "breathe":
				s = o(a / 2), c = .08 + .92 * (.5 - .5 * Math.cos(a * Math.PI));
				break;
			case "sparkle": {
				let t = Math.sin(n * 31.73 + Math.floor(a * 5) * 17.37) > .72, r = e.id === 6 || e.id >= 56;
				s = o(r ? Math.floor(a / 2) : +!!t), c = t ? 1 : r ? .04 : .66;
				break;
			}
			case "gradient": {
				let t = e.id === 10 ? a / 3 : n * i.length / r + a, c = q(t, 1), l = o(t), u = o(t + 1);
				s = l.map((e, t) => Math.round(e * (1 - c) + u[t] * c));
				break;
			}
			case "trail":
				s = q(a * r / 3 - n, r) < r * .2 ? o(1) : o(0);
				break;
			case "alternate": s = o(n + Math.floor(a * 2));
		}
		return [...s, c];
	});
}
var Ue = {
	still: "Still",
	cycle_left: "Cycle left",
	cycle_right: "Cycle right",
	move_left: "Move left",
	move_right: "Move right",
	flicker: "Flicker",
	breathe: "Breathe"
};
function We(e) {
	if (!e || typeof e != "object") return !1;
	let t = e;
	return (t.palette === void 0 || Array.isArray(t.palette) && t.palette.length > 0 && t.palette.length <= 181 && new Set(t.palette).size === t.palette.length && t.palette.every((e) => Number.isInteger(e) && (e >= 0 && e < 180 || e === 255))) && t.version === 1 && Array.isArray(t.pixels) && t.pixels.length === 50 && t.pixels.every((e) => Number.isInteger(e) && (e >= 0 && e < 180 || e === 255)) && typeof t.motion == "string" && Object.hasOwn(Ue, t.motion) && Number.isInteger(t.speed) && t.speed >= 0 && t.speed <= 100;
}
function Ge(e) {
	return {
		...e,
		pixels: [...e.pixels],
		...e.palette ? { palette: [...e.palette] } : {}
	};
}
function Ke() {
	return {
		version: 1,
		pixels: Array(50).fill(255),
		motion: "still",
		speed: 40
	};
}
function qe(e) {
	if (!/^#[0-9a-f]{6}$/i.test(e)) throw Error("Choose a valid color");
	let [t, n] = Pe(e);
	return n === 0 ? 255 : Math.round(t / 2) % 180;
}
function J(e) {
	return e === 255 ? "#ffffff" : P([e * 2, 100]);
}
function Je(e) {
	return `50 bulbs · ${e.speed === 0 ? "Still" : Ue[e.motion]}${e.motion !== "still" && e.speed > 0 ? ` · ${e.speed}%` : ""}`;
}
function Ye(e, t) {
	let n = Math.max(0, t) / 1e3 * (.15 + e.speed / 100 * 2.8), r = e.speed > 0 && e.motion !== "still", i = Math.floor(n * 10) % 50, a = e.motion.endsWith("left");
	return e.pixels.map((t, o) => {
		let s = o, c = 100;
		if (r && (e.motion.startsWith("cycle") || e.motion.startsWith("move"))) {
			if (s = o + (a ? i : -i), e.motion.startsWith("move") && (s < 0 || s >= 50)) return "#26333b";
			s = (s + 50) % 50;
		}
		r && e.motion === "breathe" && (c = 22 + 78 * (.5 + .5 * Math.cos(n * Math.PI * 2))), r && e.motion === "flicker" && (c = Math.floor(n * 5) % 2 ? 100 : 20);
		let l = e.pixels[s];
		return P(l === 255 ? [0, 0] : [l * 2, 100], c);
	});
}
// frontend/src/domain/light-state.ts
function Xe(e) {
	return Array.isArray(e) && e.length === 2 && e.every((e) => typeof e == "number" && Number.isFinite(e)) && e[0] >= 0 && e[0] <= 360 && e[1] >= 0 && e[1] <= 100;
}
function Ze(e) {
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
	} : void 0, i = t.remembered_state && typeof t.remembered_state == "object" ? t.remembered_state : {}, a = e.state === "on", o = (a ? t.effect : i.effect) ?? i.effect, s = typeof o == "string" && o ? o : "Solid", c = G(s), l = t.diy_pattern ?? i.pattern, u = s === "DIY pattern" && We(l) ? l : void 0, d = t.scene_speed ?? i.scene_speed, f = (a ? t.hs_color : i.hs_color) ?? i.hs_color, p = Xe(f) ? f : [0, 0], m = (a ? t.brightness : i.brightness) ?? i.brightness, h = typeof m == "number" && Number.isFinite(m) ? Math.max(0, Math.min(255, m)) : 255, g = s === "Solid" ? F.find((e) => e.hs && Ie(e.hs, p)) : F.find((e) => e.effect === s);
	return {
		exists: !0,
		lastCommand: r,
		blocked: e.state === "unavailable",
		state: e.state,
		isOn: a,
		effect: s,
		pattern: u,
		sceneId: c,
		sceneSpeed: typeof d == "number" && Number.isInteger(d) && d >= 1 && d <= 100 ? d : 54,
		scenePaused: !!((c || u) && a && (t.scene_paused ?? i.scene_paused) === !0),
		supportedScenes: Array.isArray(t.effect_list) ? t.effect_list.map(G).filter((e) => e !== null) : [],
		description: u ? Je(u) : c ? W[c - 1].label : s === "Christmas Red & White" ? "Alternating red and bright white" : "Solid color",
		hs: p,
		level: Math.max(1, Math.round(h / 255 * 100)),
		preset: g?.id || null,
		name: g?.name || (s === "Solid" ? "Custom color" : s),
		hex: P(p, h / 255 * 100),
		error: typeof t.last_command_error == "string" && t.last_command_error || null,
		supportsPattern: Array.isArray(t.effect_list) && t.effect_list.includes("Christmas Red & White")
	};
}
// frontend/src/ha/backend-adapter.ts
var Qe = (e) => e.backend === "hello_fairy_ble", $e = (e) => !(!e || ["unknown", "unavailable"].includes(e.state));
function et(e) {
	if (!$e(e) || !e.state.trim()) return;
	let t = Number(e.state);
	return Number.isFinite(t) ? t : void 0;
}
function tt(e, t) {
	if (!Qe(t)) return [];
	let n = e.states[t.entity]?.attributes, r = n?.recall_presets;
	if (n?.recall_presets_version !== 1 || !Array.isArray(r) || r.length > 32) return [];
	let i = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Set(), o = [];
	for (let e of r) {
		if (!e || typeof e != "object" || typeof e.id != "string" || !e.id.trim() || e.id.length > 64 || typeof e.name != "string" || !e.name.trim() || e.name.length > 64 || i.has(e.id) || a.has(e.name)) return [];
		i.add(e.id), a.add(e.name), o.push({
			id: e.id,
			name: e.name
		});
	}
	return o;
}
function nt(e, t) {
	let n = e.states[t.entity], r = Ze(n);
	if (!Qe(t)) return r;
	let i = t.preset_entity ? e.states[t.preset_entity] : void 0, a = t.speed_entity ? e.states[t.speed_entity] : void 0, o = et(i), s = et(a), c = i && i.state !== "unavailable" ? [1, 23].filter((e) => e >= Number(i.attributes.min) && e <= Number(i.attributes.max)) : [], l = n?.attributes, u = typeof l?.effect == "string" ? l.effect : "", d = o !== void 0 && Number.isInteger(o) && c.includes(o) ? o : null, f = n ? Ze({
		...n,
		attributes: {
			...l,
			remembered_state: n.state === "off" ? {
				effect: d ? K(d) : u || "Solid",
				brightness: l?.brightness,
				hs_color: l?.hs_color
			} : void 0,
			effect: d ? K(d) : u || "Solid",
			brightness: l?.brightness,
			hs_color: l?.hs_color
		}
	}) : r;
	return u && !d && (f.name = u, f.description = u, f.preset = null), f.sceneId = d, f.supportedScenes = c, f.sceneSpeed = s !== void 0 && s >= 0 && s <= 100 ? s : void 0, f.supportsSpeed = $e(a) && f.sceneSpeed !== void 0, f.speedMin = 0, f.supportsPause = !1, f.scenePaused = !1, f.supportsPattern = !1, f.pattern = void 0, f.lastCommand = void 0, f.error = null, f.blocked = !n || !["on", "off"].includes(n.state), f;
}
async function rt(e, t, n) {
	if (!Qe(t)) {
		if (n.service === "recall_preset") throw Error("Preset backend changed");
		await e.callService(n.domain || "light", n.service, {
			entity_id: t.entity,
			...n.data
		});
		return;
	}
	let r = nt(e, t);
	if (r.blocked) throw Error("Light is unavailable");
	if (n.service === "recall_preset") {
		if (n.domain !== "hello_fairy_ble" || Object.keys(n.data).length !== 1 || !tt(e, t).some((e) => e.id === n.data.preset_id)) throw Error("This preset is unavailable");
		await e.callService("hello_fairy_ble", "recall_preset", {
			entity_id: t.entity,
			preset_id: n.data.preset_id
		});
	} else if (n.service === "set_scene_speed") {
		let i = n.data.speed;
		if (!r.sceneId || !r.supportsSpeed || !Number.isInteger(i) || i < 0 || i > 100) throw Error("Scene speed is unavailable");
		await e.callService("number", "set_value", {
			entity_id: t.speed_entity,
			value: i
		});
	} else {
		if (n.domain && n.domain !== "light") throw Error("This control is not supported by this backend");
		if (!["turn_on", "turn_off"].includes(n.service)) throw Error("Unsupported light action");
		if (n.data.effect) {
			let i = G(n.data.effect);
			if (!i || !r.supportedScenes?.includes(i) || Object.keys(n.data).length !== 1) throw Error("This scene is not available in the candidate dashboard");
			await e.callService("number", "set_value", {
				entity_id: t.preset_entity,
				value: i
			});
		} else await e.callService("light", n.service, {
			entity_id: t.entity,
			...n.data
		});
	}
}
// frontend/src/domain/saved-presets.ts
function it(e) {
	return Array.isArray(e) ? e.filter((e) => !(!e || typeof e != "object" || typeof e.id != "string" || !e.id || typeof e.name != "string" || !e.name.trim() || e.name.length > 60 || ![
		"Solid",
		"Christmas Red & White",
		"DIY pattern"
	].includes(e.effect) && !G(e.effect) || e.effect === "DIY pattern" && !We(e.pattern) || G(e.effect) && (!Number.isInteger(e.scene_speed) || e.scene_speed < 1 || e.scene_speed > 100) || e.brightness != null && (!Number.isInteger(e.brightness) || e.brightness < 1 || e.brightness > 255) || e.effect === "Solid" && (!Array.isArray(e.hs_color) || e.hs_color.length !== 2 || !e.hs_color.every((e) => typeof e == "number" && Number.isFinite(e)) || e.hs_color[0] < 0 || e.hs_color[0] > 360 || e.hs_color[1] < 0 || e.hs_color[1] > 100))) : [];
}
// node_modules/lit-html/directive.js
var Y = {
	ATTRIBUTE: 1,
	CHILD: 2,
	PROPERTY: 3,
	BOOLEAN_ATTRIBUTE: 4,
	EVENT: 5,
	ELEMENT: 6
}, at = (e) => (...t) => ({
	_$litDirective$: e,
	values: t
}), ot = class {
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
}, { I: st } = je, ct = (e) => e, lt = (e) => e.strings === void 0, ut = () => document.createComment(""), X = (e, t, n) => {
	let r = e._$AA.parentNode, i = t === void 0 ? e._$AB : t._$AA;
	if (n === void 0) n = new st(r.insertBefore(ut(), i), r.insertBefore(ut(), i), e, e.options);
	else {
		let t = n._$AB.nextSibling, a = n._$AM, o = a !== e;
		if (o) {
			let t;
			n._$AQ?.(e), n._$AM = e, n._$AP !== void 0 && (t = e._$AU) !== a._$AU && n._$AP(t);
		}
		if (t !== i || o) {
			let e = n._$AA;
			for (; e !== t;) {
				let t = ct(e).nextSibling;
				ct(r).insertBefore(e, i), e = t;
			}
		}
	}
	return n;
}, Z = (e, t, n = e) => (e._$AI(t, n), e), dt = {}, ft = (e, t = dt) => e._$AH = t, pt = (e) => e._$AH, mt = (e) => {
	e._$AR(), e._$AA.remove();
}, Q = at(class extends ot {
	constructor(e) {
		if (super(e), e.type !== Y.PROPERTY && e.type !== Y.ATTRIBUTE && e.type !== Y.BOOLEAN_ATTRIBUTE) throw Error("The `live` directive is not allowed on child or event bindings");
		if (!lt(e)) throw Error("`live` bindings can only contain a single expression");
	}
	render(e) {
		return e;
	}
	update(e, [t]) {
		if (t === D || t === O) return t;
		let n = e.element, r = e.name;
		if (e.type === Y.PROPERTY) {
			if (t === n[r]) return D;
		} else if (e.type === Y.BOOLEAN_ATTRIBUTE) {
			if (!!t === n.hasAttribute(r)) return D;
		} else if (e.type === Y.ATTRIBUTE && n.getAttribute(r) === t + "") return D;
		return ft(e), t;
	}
}), ht = "M12,2L1,21H23M12,6L19.53,19H4.47M11,10V14H13V10M11,16V18H13V16", gt = "M12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22C6.47,22 2,17.5 2,12A10,10 0 0,1 12,2M12.5,7V12.25L17,14.92L16.25,16.15L11,13V7H12.5Z", _t = "M12,2A7,7 0 0,1 19,9C19,11.38 17.81,13.47 16,14.74V17A1,1 0 0,1 15,18H9A1,1 0 0,1 8,17V14.74C6.19,13.47 5,11.38 5,9A7,7 0 0,1 12,2M9,21V20H15V21A1,1 0 0,1 14,22H10A1,1 0 0,1 9,21M12,4A5,5 0 0,0 7,9C7,11.05 8.23,12.81 10,13.58V16H14V13.58C15.77,12.81 17,11.05 17,9A5,5 0 0,0 12,4Z", vt = "M12,22A10,10 0 0,1 2,12A10,10 0 0,1 12,2C17.5,2 22,6 22,11A6,6 0 0,1 16,17H14.2C13.9,17 13.7,17.2 13.7,17.5C13.7,17.6 13.8,17.7 13.8,17.8C14.2,18.3 14.4,18.9 14.4,19.5C14.5,20.9 13.4,22 12,22M12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20C12.3,20 12.5,19.8 12.5,19.5C12.5,19.3 12.4,19.2 12.4,19.1C12,18.6 11.8,18.1 11.8,17.5C11.8,16.1 12.9,15 14.3,15H16A4,4 0 0,0 20,11C20,7.1 16.4,4 12,4M6.5,10C7.3,10 8,10.7 8,11.5C8,12.3 7.3,13 6.5,13C5.7,13 5,12.3 5,11.5C5,10.7 5.7,10 6.5,10M9.5,6C10.3,6 11,6.7 11,7.5C11,8.3 10.3,9 9.5,9C8.7,9 8,8.3 8,7.5C8,6.7 8.7,6 9.5,6M14.5,6C15.3,6 16,6.7 16,7.5C16,8.3 15.3,9 14.5,9C13.7,9 13,8.3 13,7.5C13,6.7 13.7,6 14.5,6M17.5,10C18.3,10 19,10.7 19,11.5C19,12.3 18.3,13 17.5,13C16.7,13 16,12.3 16,11.5C16,10.7 16.7,10 17.5,10Z", yt = "M16.56,5.44L15.11,6.89C16.84,7.94 18,9.83 18,12A6,6 0 0,1 12,18A6,6 0 0,1 6,12C6,9.83 7.16,7.94 8.88,6.88L7.44,5.44C5.36,6.88 4,9.28 4,12A8,8 0 0,0 12,20A8,8 0 0,0 20,12C20,9.28 18.64,6.88 16.56,5.44M13,3H11V13H13", bt = ":host{color:var(--primary-text-color,#212121);--hf-accent:var(--primary-color,#03a9f4);--hf-muted:var(--secondary-text-color,#656565);--hf-line:var(--divider-color,#dedede);font-family:var(--paper-font-body1_-_font-family,Roboto, Arial, sans-serif);display:block}*{box-sizing:border-box}:host{padding:20px}[hidden]{display:none!important}button,input{font:inherit}button{cursor:pointer;touch-action:manipulation}button:disabled,input:disabled{cursor:default;opacity:.4}button:focus-visible,input:focus-visible{outline:2px solid var(--hf-accent);outline-offset:3px}.heading{align-items:center;gap:12px;margin-bottom:22px;display:flex}.bulb{color:var(--state-light-active-color,#d49b00);width:26px;height:26px}.identity{flex:1;min-width:0}h2{overflow-wrap:anywhere;margin:0 0 4px;font-size:17px;font-weight:500;line-height:1.4}.status{color:var(--hf-muted);font-size:13px;line-height:1.5}.power{width:46px;height:46px;color:var(--hf-muted);background:var(--secondary-background-color,#f0f1f3);border:0;border-radius:50%;flex-shrink:0;place-items:center;display:grid}.power[aria-pressed=true]{color:var(--hf-accent);background:color-mix(in srgb, var(--hf-accent) 14%, transparent)}.brightness-header{justify-content:space-between;align-items:center;gap:12px;font-size:14px;display:flex}output{font-variant-numeric:tabular-nums;color:var(--hf-muted)}input[type=range]{width:100%;height:42px;accent-color:var(--hf-accent);margin:0 0 14px}h3{margin:0 0 14px;font-size:14px;font-weight:500;line-height:1.5}.custom{border:1px solid var(--hf-line);cursor:pointer;border-radius:10px;align-items:center;gap:10px;min-height:50px;padding:9px 12px;font-size:14px;display:flex}.custom>span{flex:1}input[type=color]{border:1px solid var(--hf-line);background:var(--card-background-color,#fff);cursor:pointer;border-radius:6px;width:44px;height:36px;padding:2px}.footer{color:var(--hf-muted);align-items:center;gap:8px;margin-top:16px;font-size:12px;line-height:1.6;display:flex}.footer svg{width:17px;height:17px}.error{background:color-mix(in srgb, var(--error-color,#db4437) 12%, transparent);color:var(--error-color,#db4437);border-radius:9px;align-items:center;gap:8px;margin-top:14px;padding:10px 12px;font-size:13px;line-height:1.5;display:flex}.error>span{overflow-wrap:anywhere;flex:1;min-width:0}.error svg{width:20px;height:20px}.retry{color:inherit;background:0 0;border:0;min-height:44px;padding:0 4px;font-weight:500}.details{min-height:44px;color:var(--hf-accent);background:0 0;border:0;margin:12px auto -4px;padding:8px 12px;font-size:13px;display:block}.command-diagnostics{color:var(--secondary-text-color,#666);overflow-wrap:anywhere;margin-top:16px;font-size:13px}.command-diagnostics summary{cursor:pointer;padding-block:10px}.command-diagnostics p{margin:6px 0}@media (max-width:350px){:host{padding:16px}.heading{gap:8px}}hf-color-swatches{margin-bottom:20px}svg{fill:currentColor;flex-shrink:0;width:24px;height:24px}.selection-description{color:var(--hf-muted);overflow-wrap:anywhere;margin-top:3px;font-size:13px;line-height:1.5}.tabs{border-bottom:1px solid var(--hf-line);margin-bottom:20px;display:flex}.tab{min-height:44px;color:var(--hf-muted);background:0 0;border:0;border-bottom:2px solid #0000;flex:1;padding:12px 5px;font-size:14px}.tab[aria-selected=true]{color:var(--hf-accent);border-bottom-color:var(--hf-accent);font-weight:500}.levels{gap:20px;display:flex}.levels>div{flex:1;min-width:0}.panel-actions{flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin-top:16px;display:flex}.panel-actions:empty{display:none}.scene-pause{border:1px solid var(--hf-line);background:0 0;border-radius:9px;min-height:44px;padding:8px 12px}.save-current{min-height:44px;color:var(--hf-accent);background:0 0;border:0;margin-left:auto;padding:6px 0;font-size:14px}.scene-note{color:var(--hf-muted);margin:4px 0 0;font-size:12px;line-height:1.5}", xt = class extends N {
	static properties = {
		selected: { attribute: !1 },
		disabled: { type: Boolean },
		supportsPattern: { type: Boolean }
	};
	static styles = s`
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
		return E`<div class="swatches" role="group" aria-label="Common colors and Christmas pattern">
      ${F.map((e) => E`<button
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
customElements.get("hf-color-swatches") || customElements.define("hf-color-swatches", xt);
// node_modules/lit-html/directives/repeat.js
var St = (e, t, n) => {
	let r = /* @__PURE__ */ new Map();
	for (let i = t; i <= n; i++) r.set(e[i], i);
	return r;
}, Ct = at(class extends ot {
	constructor(e) {
		if (super(e), e.type !== Y.CHILD) throw Error("repeat() can only be used in text expressions");
	}
	dt(e, t, n) {
		let r;
		n === void 0 ? n = t : t !== void 0 && (r = t);
		let i = [], a = [], o = 0;
		for (let t of e) i[o] = r ? r(t, o) : o, a[o] = n(t, o), o++;
		return {
			values: a,
			keys: i
		};
	}
	render(e, t, n) {
		return this.dt(e, t, n).values;
	}
	update(e, [t, n, r]) {
		let i = pt(e), { values: a, keys: o } = this.dt(t, n, r);
		if (!Array.isArray(i)) return this.ut = o, a;
		let s = this.ut ??= [], c = [], l, u, d = 0, f = i.length - 1, p = 0, m = a.length - 1;
		for (; d <= f && p <= m;) if (i[d] === null) d++;
		else if (i[f] === null) f--;
		else if (s[d] === o[p]) c[p] = Z(i[d], a[p]), d++, p++;
		else if (s[f] === o[m]) c[m] = Z(i[f], a[m]), f--, m--;
		else if (s[d] === o[m]) c[m] = Z(i[d], a[m]), X(e, c[m + 1], i[d]), d++, m--;
		else if (s[f] === o[p]) c[p] = Z(i[f], a[p]), X(e, i[d], i[f]), f--, p++;
		else if (l === void 0 && (l = St(o, p, m), u = St(s, d, f)), l.has(s[d])) {
			if (l.has(s[f])) {
				let t = u.get(o[p]), n = t === void 0 ? null : i[t];
				if (n === null) {
					let t = X(e, i[d]);
					Z(t, a[p]), c[p] = t;
				} else c[p] = Z(n, a[p]), X(e, i[d], n), i[t] = null;
				p++;
			} else mt(i[f]), f--;
		} else mt(i[d]), d++;
		for (; p <= m;) {
			let t = X(e, c[m + 1]);
			Z(t, a[p]), c[p++] = t;
		}
		for (; d <= f;) {
			let e = i[d++];
			e !== null && mt(e);
		}
		return this.ut = o, ft(e, c), D;
	}
}), wt = class extends N {
	static properties = {
		scene: { type: Number },
		speed: { type: Number },
		playing: { type: Boolean }
	};
	_frame = 0;
	_visible = !1;
	_lastPaint = -1e400;
	_observer;
	_motion;
	constructor() {
		super(), this.scene = 1, this.speed = 54, this.playing = !0;
	}
	static styles = s`
    :host {
      display: block;
    }
    canvas {
      display: block;
      width: 100%;
      height: auto;
      aspect-ratio: 2.2;
      border-radius: 8px;
      background: #111e28;
    }
  `;
	render() {
		let e = W[this.scene - 1];
		return E`<canvas
      width="264"
      height="120"
      role="img"
      aria-label=${e ? `Scene ${e.id}: ${e.label}. Approximate animation.` : "Scene preview unavailable"}
    ></canvas>`;
	}
	connectedCallback() {
		super.connectedCallback(), this._motion = matchMedia("(prefers-reduced-motion: reduce)"), this._motion.addEventListener("change", this._sync), document.addEventListener("visibilitychange", this._sync), this._observer = new IntersectionObserver(([e]) => {
			this._visible = e?.isIntersecting ?? !1, this._sync();
		}), this._observer.observe(this);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), cancelAnimationFrame(this._frame), this._observer?.disconnect(), this._motion?.removeEventListener("change", this._sync), document.removeEventListener("visibilitychange", this._sync);
	}
	updated() {
		this._sync();
	}
	_sync = () => {
		cancelAnimationFrame(this._frame), this._paint(2.3), this.isConnected && this.playing && this._visible && !document.hidden && !this._motion?.matches && (this._frame = requestAnimationFrame(this._tick));
	};
	_tick = (e) => {
		e - this._lastPaint >= 1e3 / 24 && (this._paint(e / 1e3), this._lastPaint = e), this._frame = requestAnimationFrame(this._tick);
	};
	_paint(e) {
		let t = this.renderRoot.querySelector("canvas"), n = t?.getContext("2d"), r = W[this.scene - 1];
		if (!t || !n || !r) return;
		n.clearRect(0, 0, t.width, t.height);
		let i = He(r, e, this.speed), a = i.map((e, t) => ({
			x: 18 + (t < 16 ? t : 31 - t) * 15.2,
			y: t < 16 ? 33 : 87
		}));
		n.strokeStyle = "#53606a", n.lineWidth = 1.5, n.beginPath(), a.forEach((e, t) => t ? n.lineTo(e.x, e.y) : n.moveTo(e.x, e.y)), n.stroke(), i.forEach(([e, t, r, i], o) => {
			let s = a[o];
			n.fillStyle = "#34424d", n.beginPath(), n.arc(s.x, s.y, 3.4, 0, Math.PI * 2), n.fill(), n.shadowColor = `rgba(${e},${t},${r},${i})`, n.shadowBlur = i > .3 ? 9 : 0, n.fillStyle = `rgba(${e},${t},${r},${i})`, n.beginPath(), n.arc(s.x, s.y, 3.4, 0, Math.PI * 2), n.fill(), n.shadowBlur = 0;
		});
	}
};
customElements.define("hf-scene-thumbnail", wt);
// frontend/src/components/scene-browser.ts
var Tt = class extends N {
	static properties = {
		selected: { type: Number },
		speed: { type: Number },
		disabled: { type: Boolean },
		supported: { attribute: !1 },
		entityKey: { type: String },
		_page: { state: !0 }
	};
	constructor() {
		super(), this.speed = 54, this.supported = [], this._page = 0;
	}
	static styles = s`
    :host {
      display: block;
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 10px;
    }
    button {
      font: inherit;
      color: inherit;
      cursor: pointer;
      touch-action: manipulation;
    }
    .tile {
      padding: 4px;
      border: 2px solid transparent;
      border-radius: 11px;
      background: var(--secondary-background-color, #eef1f4);
      min-width: 0;
      min-height: 60px;
    }
    .tile[aria-pressed='true'] {
      border-color: var(--primary-color, #03a9f4);
      outline: 2px solid color-mix(in srgb, var(--primary-color, #03a9f4) 18%, transparent);
      outline-offset: 2px;
    }
    button:disabled {
      opacity: 0.45;
      cursor: default;
    }
    .pager {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      font-size: 12px;
      color: var(--secondary-text-color, #666);
      font-variant-numeric: tabular-nums;
    }
    .pager button {
      min-width: 44px;
      min-height: 44px;
      border: 0;
      background: transparent;
      color: var(--primary-color, #03a9f4);
    }
    .empty {
      font-size: 13px;
      color: var(--secondary-text-color, #666);
    }
  `;
	willUpdate(e) {
		if (e.has("entityKey") && (this._page = 0), e.has("selected") || e.has("entityKey")) {
			let e = this.supported.indexOf(this.selected ?? -1);
			e >= 0 && (this._page = Math.floor(e / 12));
		}
		this._page = Math.max(0, Math.min(this._page, Math.ceil(this.supported.length / 12) - 1));
	}
	render() {
		let e = this._page * 12;
		return this.supported.length ? E`<div class="grid" role="group" aria-label="App scene thumbnails">
        ${Ct(this.supported.slice(e, e + 12), (e) => e, (e) => E`<button
              class="tile"
              type="button"
              aria-label=${`${K(e)}: ${W[e - 1].label}`}
              title=${`${K(e)}: ${W[e - 1].label}`}
              aria-pressed=${String(e === this.selected)}
              ?disabled=${this.disabled}
              @click=${() => this.dispatchEvent(new CustomEvent("light-action", {
			detail: {
				service: "turn_on",
				data: { effect: K(e) }
			},
			bubbles: !0,
			composed: !0
		}))}
            >
              <hf-scene-thumbnail .scene=${e} .speed=${this.speed}></hf-scene-thumbnail>
            </button>`)}
      </div>
      <div class="pager">
        <button
          type="button"
          aria-label="Previous scenes"
          ?disabled=${this._page === 0}
          @click=${() => this._page--}
        >
          ‹
        </button>
        <span
          >${e + 1}–${Math.min(e + 12, this.supported.length)} of
          ${this.supported.length}</span
        >
        <button
          type="button"
          aria-label="Next scenes"
          ?disabled=${e + 12 >= this.supported.length}
          @click=${() => this._page++}
        >
          ›
        </button>
      </div>` : E`<p class="empty">App scenes are not available on this integration version.</p>`;
	}
};
customElements.define("hf-scene-browser", Tt);
// frontend/src/components/hello-fairy-controls.ts
var $ = (e, t = "") => E`<svg class=${t} viewBox="0 0 24 24" aria-hidden="true">
    <path d=${e}></path>
  </svg>`, Et = class extends N {
	static properties = {
		model: { attribute: !1 },
		name: { type: String },
		pending: { type: Boolean },
		error: { attribute: !1 },
		canRetry: { type: Boolean },
		footer: { type: String },
		_draftLevel: { state: !0 },
		_draftSpeed: { state: !0 },
		tab: { type: String },
		entityKey: { type: String },
		supportsPresets: { type: Boolean },
		canEditPresets: { type: Boolean },
		canSave: { type: Boolean }
	};
	static styles = o(bt);
	willUpdate(e) {
		e.has("entityKey") && (this._draftLevel = void 0, this._draftSpeed = void 0);
	}
	_selectTab(e) {
		this.tab = e, this._draftSpeed = void 0, this._draftLevel = void 0, this.dispatchEvent(new CustomEvent("tab-selected", {
			detail: e,
			bubbles: !0,
			composed: !0
		}));
	}
	_intent(e) {
		this.dispatchEvent(new CustomEvent("light-action", {
			detail: e,
			bubbles: !0,
			composed: !0
		}));
	}
	_preset(e) {
		let t = F.find((t) => t.id === e.detail.id);
		t && this._intent(Re(t));
	}
	render() {
		let e = this.model || Ze(), t = e.exists ? e.blocked ? "Unavailable" : this.pending ? "Sending command…" : this.error || e.state === "unknown" ? "State unknown" : `${e.isOn ? e.scenePaused ? "Paused" : "On" : "Off"} · ${e.name}` : "Entity not found", n = this.tab || "colors";
		return E` <div class="heading">
        ${$(_t, "bulb")}
        <div class="identity">
          <h2>${this.name || "Hello Fairy"}</h2>
          <div class="status" role="status" aria-live="polite">${t}</div>
          ${e.exists && !e.blocked && e.description !== e.name ? E`<div class="selection-description">${e.description}</div>` : O}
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
          ${$(yt)}
        </button>
      </div>
      <div class="tabs" role="tablist" aria-label="Light controls">
        ${[
			"colors",
			"scenes",
			"saved"
		].map((e, t) => E`<button
              class="tab"
              type="button"
              id=${`tab-${e}`}
              role="tab"
              aria-controls=${`panel-${e}`}
              aria-selected=${String(n === e)}
              ?disabled=${e === "saved" && !this.supportsPresets}
              @click=${() => this._selectTab(e)}
              @keydown=${(e) => {
			if (![
				"ArrowLeft",
				"ArrowRight",
				"Home",
				"End"
			].includes(e.key)) return;
			e.preventDefault();
			let n = [
				"colors",
				"scenes",
				...this.supportsPresets ? ["saved"] : []
			], r = e.key === "Home" ? 0 : e.key === "End" ? n.length - 1 : (t + (e.key === "ArrowRight" ? 1 : -1) + n.length) % n.length;
			this._selectTab(n[r]), this.updateComplete.then(() => this.shadowRoot?.querySelector(`#tab-${n[r]}`)?.focus());
		}}
            >
              ${e === "colors" ? "Colors" : e === "scenes" ? "Scenes" : "Saved"}
            </button>`)}
      </div>
      <div class="levels">
        <div>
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
            .value=${Q(String(this._draftLevel ?? e.level))}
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
        </div>
        ${n === "scenes" || n === "saved" && (e.sceneId || e.pattern && e.pattern.motion !== "still") ? E`<div>
                <div class="brightness-header">
                  <label for="scene-speed">Speed</label
                  ><output for="scene-speed"
                    >${this._draftSpeed ?? e.pattern?.speed ?? e.sceneSpeed ?? 54}%</output
                  >
                </div>
                <input
                  id="scene-speed"
                  type="range"
                  min=${e.pattern ? "0" : String(e.speedMin ?? 1)}
                  max="100"
                  step="1"
                  .value=${Q(String(this._draftSpeed ?? e.pattern?.speed ?? e.sceneSpeed ?? 54))}
                  ?disabled=${e.blocked || e.supportsSpeed === !1 || !(e.sceneId || e.pattern) || this.pending}
                  @input=${(e) => this._draftSpeed = Number(e.target.value)}
                  @change=${(t) => {
			this._draftSpeed = void 0, this._intent({
				domain: "hello_fairy",
				service: e.pattern ? "set_pattern_speed" : "set_scene_speed",
				data: { speed: Number(t.target.value) }
			});
		}}
                  @blur=${() => this._draftSpeed = void 0}
                />
              </div>` : O}
      </div>
      <section
        id="panel-colors"
        role="tabpanel"
        aria-labelledby="tab-colors"
        ?hidden=${n !== "colors"}
      >
        <hf-color-swatches
          .selected=${e.state === "unknown" || this.error ? null : e.preset}
          .disabled=${e.blocked}
          .supportsPattern=${e.supportsPattern}
          @preset-selected=${this._preset}
        ></hf-color-swatches>
        <label class="custom" for="custom-color"
          >${$(vt)}<span>Custom color</span>
          <input
            id="custom-color"
            type="color"
            .value=${Q(e.hex)}
            aria-label="Choose a custom light color"
            ?disabled=${e.blocked}
            @change=${(e) => this._intent(Fe(e.target.value))}
        /></label>
      </section>
      <section
        id="panel-scenes"
        role="tabpanel"
        aria-labelledby="tab-scenes"
        ?hidden=${n !== "scenes"}
      >
        ${n === "scenes" ? E`<hf-scene-browser
                  .entityKey=${this.entityKey}
                  .selected=${e.error || e.state === "unknown" ? null : e.sceneId}
                  .speed=${e.sceneSpeed ?? 54}
                  .supported=${e.supportedScenes || []}
                  .disabled=${e.blocked}
                ></hf-scene-browser>
                <p class="scene-note">Approximate previews · Tap a thumbnail to play</p>` : O}
      </section>
      <div class="panel-actions">
        ${e.supportsPause !== !1 && (e.sceneId || e.pattern && e.pattern.motion !== "still" && e.pattern.speed > 0) ? E`<button class="scene-pause" type="button" ?disabled=${e.blocked || !e.isOn || this.pending || !!this.error || e.state === "unknown"} @click=${() => this._intent({
			domain: "hello_fairy",
			service: "pause_scene",
			data: { paused: !e.scenePaused }
		})}>${e.scenePaused ? "Resume scene" : "Pause scene"}</button>` : O}
        ${this.supportsPresets && this.canEditPresets !== !1 ? E`<button class="save-current" type="button" ?disabled=${!this.canSave} @click=${() => this.dispatchEvent(new CustomEvent("save-current", {
			bubbles: !0,
			composed: !0
		}))}>＋ Save current</button>` : O}
      </div>
      <div
        id="panel-saved"
        role=${n === "saved" ? "tabpanel" : O}
        aria-labelledby=${n === "saved" ? "tab-saved" : O}
      >
        <slot name="saved-presets"></slot>
      </div>
      <div class="footer" ?hidden=${!this.footer}>
        ${$(gt)}<span>${this.footer}</span>
      </div>
      ${e.lastCommand ? E`<details class="command-diagnostics">
              <summary>
                Last command:
                ${e.lastCommand.result === "completed" ? "transmitted" : e.lastCommand.result}
              </summary>
              <p>
                ${e.lastCommand.action === "turn_off" ? "Turn off" : e.lastCommand.action === "pause_scene" ? "Pause / resume scene" : "Turn on / adjust"}
                ·
                <time datetime=${e.lastCommand.finishedAt || e.lastCommand.startedAt}
                  >${new Date(e.lastCommand.finishedAt || e.lastCommand.startedAt).toLocaleString()}</time
                >
              </p>
              <p>Bluetooth transmission status only. Bulb output is not confirmed.</p>
            </details>` : O}
      <div class="error" role="status" aria-live="polite" ?hidden=${!this.error}>
        ${$(ht)}<span>${this.error ? `Command failed: ${this.error}` : ""}</span>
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
customElements.get("hf-light-controls") || customElements.define("hf-light-controls", Et);
// frontend/src/components/pattern-preview.ts
var Dt = class extends N {
	static properties = {
		pattern: { attribute: !1 },
		playing: { type: Boolean },
		_elapsed: { state: !0 }
	};
	_raf = 0;
	_base = 0;
	_last = 0;
	_visible = !0;
	_observer;
	_media;
	constructor() {
		super(), this.playing = !1, this._elapsed = 0;
	}
	static styles = s`
    :host {
      display: block;
      min-width: 0;
    }
    svg {
      display: block;
      width: 100%;
      height: auto;
      background: #121d25;
      border-radius: 8px;
    }
  `;
	connectedCallback() {
		super.connectedCallback(), this._media = window.matchMedia?.("(prefers-reduced-motion: reduce)"), this._media?.addEventListener("change", this._sync), document.addEventListener("visibilitychange", this._sync), typeof IntersectionObserver < "u" && (this._observer = new IntersectionObserver((e) => {
			this._visible = e[0]?.isIntersecting ?? !0, this._sync();
		}), this._observer.observe(this));
	}
	disconnectedCallback() {
		super.disconnectedCallback(), cancelAnimationFrame(this._raf), this._raf = 0, this._observer?.disconnect(), this._media?.removeEventListener("change", this._sync), document.removeEventListener("visibilitychange", this._sync);
	}
	willUpdate(e) {
		e.has("pattern") && (this._elapsed = 0, this._base = performance.now());
	}
	updated() {
		this._sync();
	}
	_sync = () => {
		let e = this.isConnected && this.playing && this._visible && !document.hidden && !this._media?.matches && this.pattern?.motion !== "still" && this.pattern?.speed !== 0;
		e && !this._raf && (this._base = performance.now() - this._elapsed, this._raf = requestAnimationFrame(this._tick)), !e && this._raf && (cancelAnimationFrame(this._raf), this._raf = 0);
	};
	_tick = (e) => {
		e - this._last >= 1e3 / 24 && (this._elapsed = e - this._base, this._last = e), this._raf = requestAnimationFrame(this._tick);
	};
	render() {
		return this.pattern ? E`<svg viewBox="0 0 1000 150" role="img" aria-label="Approximate DIY pattern preview">
      <path d="M20 45H980V105H20" stroke="#53636e" stroke-width="2" fill="none"></path>
      ${Ye(this.pattern, this._elapsed).map((e, t) => xe`<circle cx=${t < 25 ? 20 + t * 40 : 980 - (t - 25) * 40} cy=${t < 25 ? 45 : 105} r="7" fill=${e}></circle>`)}
    </svg>` : E``;
	}
};
customElements.get("hf-pattern-preview") || customElements.define("hf-pattern-preview", Dt);
// frontend/src/components/saved-presets.ts
var Ot = class extends N {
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
		_message: { state: !0 },
		compact: {
			type: Boolean,
			reflect: !0
		},
		libraryVisible: { type: Boolean },
		supportsDiy: { type: Boolean }
	};
	_editing = null;
	_sequence = 0;
	_returnFocus = null;
	constructor() {
		super(), this.presets = [], this._mode = null, this._name = "", this._includeBrightness = !0, this._busy = !1, this._error = "", this._message = "", this.compact = !1, this.libraryVisible = !0, this.supportsDiy = !1;
	}
	openSave() {
		this.canSave && !this._busy && !this.blocked && this._open("save");
	}
	static styles = s`
    :host {
      display: block;
      margin: 20px 0;
      color: var(--primary-text-color, #212121);
      font: inherit;
    }
    [hidden] {
      display: none !important;
    }
    :host([compact]) {
      margin: 0;
    }
    .compact-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 10px;
    }
    .row.compact {
      position: relative;
      display: block;
      padding: 4px;
      border: 2px solid transparent;
      border-radius: 11px;
      background: var(--secondary-background-color, #eef1f4);
      min-width: 0;
    }
    .row.compact.selected {
      border-color: var(--primary-color, #03a9f4);
    }
    .compact .apply {
      display: block;
      width: 100%;
      padding: 0;
      min-height: 60px;
    }
    .compact .preview {
      display: block;
      width: 100%;
      height: auto;
      aspect-ratio: 2.2;
      border-radius: 6px;
    }
    .compact .menu {
      display: block;
      margin-left: auto;
      margin-top: 2px;
      padding: 0;
      min-width: 44px;
      min-height: 44px;
      border-radius: 8px;
      background: color-mix(in srgb, var(--card-background-color, #fff) 85%, transparent);
      color: var(--primary-text-color, #212121);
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
	async _run(t, n) {
		if (this._busy || this.blocked || !this.execute) return;
		let r = ++this._sequence;
		this._busy = !0, this._error = "", this._message = "";
		try {
			if (await this.execute(t), r !== this._sequence) return;
			this._mode = null, this._message = n, this.shadowRoot?.querySelector("dialog")?.close(), this._returnFocus?.focus();
		} catch (t) {
			r === this._sequence && (this._error = e(t));
		} finally {
			r === this._sequence && (this._busy = !1);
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
		return E`<dialog
      @cancel=${(e) => {
			e.preventDefault(), this._close();
		}}
      aria-labelledby="preset-title"
    >
      <h3 id="preset-title">
        ${e === "save" ? "Save preset" : e === "rename" ? "Rename preset" : e === "delete" ? "Delete preset?" : e === "replace" ? "Replace preset settings?" : t?.name}
      </h3>
      ${n ? E`<form @submit=${this._submit}>
              <label for="preset-name">Name</label
              ><input
                id="preset-name"
                type="text"
                maxlength="60"
                required
                .value=${Q(this._name)}
                ?disabled=${this._busy}
                @input=${(e) => {
			this._name = e.target.value;
		}}
              />
              ${e === "save" ? this._brightnessCheck() : O}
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
            </form>` : e === "manage" ? E`
                ${t?.pattern && this.supportsDiy ? E`<button
                          class="manage"
                          ?disabled=${this._busy || this.blocked || !r}
                          @click=${() => {
			this._close(), this.dispatchEvent(new CustomEvent("edit-pattern", {
				detail: structuredClone(t),
				bubbles: !0,
				composed: !0
			}));
		}}
                        >
                          Edit pattern</button
                        ><button
                          class="manage"
                          ?disabled=${this._busy || this.blocked || !r}
                          @click=${() => {
			this._close(), this.dispatchEvent(new CustomEvent("duplicate-pattern", {
				detail: structuredClone(t),
				bubbles: !0,
				composed: !0
			}));
		}}
                        >
                          Duplicate pattern
                        </button>` : O}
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
              ` : E`<p>${t?.name}</p>
                <p>
                  ${e === "delete" ? "The lights will keep their current settings. Actions using this preset ID will need updating." : "The name and ID stay the same. Automations using this preset will use the new settings."}
                </p>
                ${e === "replace" ? this._brightnessCheck() : O}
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
      ${r ? O : E`<p class="error" role="alert">This preset was deleted in another client.</p>`}
    </dialog>`;
	}
	_brightnessCheck() {
		return E`<label class="check"
      ><input
        type="checkbox"
        .checked=${Q(this._includeBrightness)}
        ?disabled=${this._busy}
        @change=${(e) => {
			this._includeBrightness = e.target.checked;
		}}
      />Include brightness</label
    >`;
	}
	render() {
		return E`<div ?hidden=${!this.libraryVisible}>
        ${this.supportsDiy ? E`<div class="heading"><button class="text-button" ?disabled=${this.blocked || this._busy} @click=${() => this.dispatchEvent(new CustomEvent("create-pattern", {
			bubbles: !0,
			composed: !0
		}))}>＋ Create pattern</button></div>` : O}
        <div class="heading" ?hidden=${this.compact}>
          <h3>Saved presets</h3>
          <button
            class="text-button save"
            ?disabled=${!this.canSave || this._busy}
            @click=${() => this._open("save")}
          >
            ＋ Save current
          </button>
        </div>
        ${this.presets.length ? E`<div class=${this.compact ? "compact-grid" : "list"}>
                ${this.presets.map((e) => E`<div
                      class=${`row ${this.compact ? "compact" : ""} ${e.id === this.activeId ? "selected" : ""}`}
                    >
                      <button
                        class="apply"
                        aria-label=${`Apply ${e.name}`}
                        title=${`${e.name} · ${G(e.effect) ? e.effect + " · Speed " + e.scene_speed + "%" : e.effect} · ${e.brightness == null ? "Keeps brightness" : Math.round(e.brightness / 255 * 100) + "%"}`}
                        aria-pressed=${String(e.id === this.activeId)}
                        ?disabled=${this.blocked || this._busy}
                        @click=${() => void this._run({
			service: "apply_preset",
			data: { preset_id: e.id }
		}, "Preset applied")}
                      >
                        ${e.pattern ? E`<hf-pattern-preview
                                .pattern=${e.pattern}
                                .playing=${e.pattern.motion !== "still" && e.pattern.speed > 0}
                              ></hf-pattern-preview>` : G(e.effect) ? E`<hf-scene-thumbnail
                                  .scene=${G(e.effect)}
                                  .speed=${e.scene_speed ?? 54}
                                ></hf-scene-thumbnail>` : E`<span
                                  class="preview"
                                  style=${`--preview:${e.effect === "Solid" ? P(e.hs_color || [0, 0]) : "repeating-linear-gradient(120deg,#df2638 0 8px,#fafafa 8px 16px)"}`}
                                ></span>`}
                        ${this.compact ? O : E`<span
                                ><span class="name">${e.name}</span
                                ><span class="meta"
                                  >${G(e.effect) ? e.effect + " · Speed " + e.scene_speed + "%" : e.effect === "Solid" ? "Color" : "Pattern"}
                                  ·
                                  ${e.brightness == null ? "Keeps brightness" : Math.round(e.brightness / 255 * 100) + "%"}</span
                                ></span
                              >`}</button
                      ><button
                        class="menu"
                        aria-label=${`Manage ${e.name}`}
                        ?disabled=${this.blocked || this._busy}
                        @click=${() => this._open("manage", e)}
                      >
                        •••
                      </button>
                    </div>`)}
              </div>` : E`<p class="empty">Save a color or pattern to use it again.</p>`}
      </div>
      <p class="message" role="status" aria-live="polite">${this._message}</p>
      ${this._error && !this._mode ? E`<p class="error" role="alert">${this._error}</p>` : O}
      ${this._mode ? this._dialog() : O}`;
	}
};
customElements.get("hf-saved-presets") || customElements.define("hf-saved-presets", Ot);
// frontend/src/components/pattern-editor.ts
function kt(e) {
	return {
		...e,
		pattern: Ge(e.pattern),
		palette: [...e.palette]
	};
}
var At = class extends N {
	static properties = {
		preset: { attribute: !1 },
		presets: { attribute: !1 },
		entityKey: { attribute: !1 },
		brightness: { type: Number },
		blocked: { type: Boolean },
		execute: { attribute: !1 },
		motions: { attribute: !1 },
		_draft: { state: !0 },
		_brush: { state: !0 },
		duplicate: { type: Boolean },
		_inputColor: { state: !0 },
		_busy: { state: !0 },
		_error: { state: !0 },
		_playing: { state: !0 },
		_discard: { state: !0 }
	};
	_initial = "";
	_past = [];
	_future = [];
	_sequence = 0;
	_origin;
	constructor() {
		super(), this.preset = null, this.presets = [], this.entityKey = "", this.brightness = 255, this.blocked = !1, this.duplicate = !1, this.motions = ["still"], this._draft = {
			name: "",
			pattern: Ke(),
			palette: [
				0,
				255,
				60,
				120
			]
		}, this._brush = 0, this._inputColor = "#ff0000", this._busy = !1, this._error = "", this._playing = !1, this._discard = !1;
	}
	static styles = s`
    :host {
      display: block;
      font: inherit;
      color: var(--primary-text-color, #212121);
      padding: 24px;
    }
    * {
      box-sizing: border-box;
    }
    [hidden] {
      display: none !important;
    }
    h2 {
      font-size: 20px;
      font-weight: 500;
      margin: 0 0 4px;
    }
    p {
      margin: 8px 0;
    }
    button,
    input,
    select {
      font: inherit;
      color: inherit;
    }
    button {
      min-height: 44px;
      border: 1px solid var(--divider-color, #ddd);
      border-radius: 9px;
      padding: 9px 12px;
      background: var(--card-background-color, #fff);
      cursor: pointer;
    }
    button:disabled {
      opacity: 0.45;
      cursor: default;
    }
    input[type='text'],
    select {
      width: 100%;
      min-height: 44px;
      border: 1px solid var(--divider-color, #ddd);
      border-radius: 8px;
      padding: 9px 11px;
      background: var(--card-background-color, #fff);
    }
    input[type='range'] {
      width: 100%;
      min-height: 32px;
      accent-color: var(--primary-color, #03a9f4);
    }
    .heading,
    .row,
    footer {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }
    .heading {
      margin-bottom: 22px;
    }
    .heading .back {
      border: 0;
      color: var(--primary-color, #03a9f4);
    }
    .field {
      display: grid;
      gap: 7px;
      font-size: 13px;
      min-width: 0;
    }
    .muted,
    .caption {
      color: var(--secondary-text-color, #666);
      font-size: 12px;
    }
    .caption {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      margin: 18px 0 10px;
    }
    .bulbs {
      display: grid;
      grid-template-columns: repeat(10, minmax(0, 1fr));
      gap: 6px;
    }
    .bulb {
      aspect-ratio: 1;
      padding: 0;
      min-width: 0;
      min-height: 44px;
      border-radius: 50%;
      background: var(--paint);
      color: var(--paint-ink);
      font-size: 11px;
    }
    .palette {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
    }
    .swatch {
      padding: 4px;
      display: grid;
      place-items: center;
      width: 44px;
      height: 44px;
      border: 2px solid transparent;
      border-radius: 50%;
    }
    .swatch[aria-pressed='true'] {
      border-color: var(--primary-color, #03a9f4);
    }
    .swatch span {
      display: block;
      width: 30px;
      height: 30px;
      border: 1px solid #aaa;
      border-radius: 50%;
      background: var(--paint);
    }
    .custom {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
    }
    input[type='color'] {
      width: 44px;
      height: 44px;
      padding: 3px;
      border: 1px solid var(--divider-color, #ddd);
      border-radius: 8px;
      background: var(--card-background-color, #fff);
    }
    .tools {
      margin-top: 14px;
    }
    .playback {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
      margin-top: 22px;
      padding-top: 18px;
      border-top: 1px solid var(--divider-color, #ddd);
    }
    .speed-head {
      display: flex;
      justify-content: space-between;
      gap: 8px;
      font-size: 13px;
    }
    .check {
      display: flex;
      gap: 8px;
      align-items: center;
      min-height: 44px;
      font-size: 13px;
      margin-top: 14px;
    }
    footer {
      justify-content: space-between;
      margin-top: 18px;
      padding-top: 18px;
      border-top: 1px solid var(--divider-color, #ddd);
    }
    .primary {
      background: var(--primary-color, #03a9f4);
      color: var(--text-primary-color, #fff);
      border-color: var(--primary-color, #03a9f4);
    }
    .error {
      color: var(--error-color, #b00020);
      font-size: 13px;
      overflow-wrap: anywhere;
    }
    @media (max-width: 620px) {
      :host {
        padding: 16px;
      }
      .bulbs {
        grid-template-columns: repeat(5, minmax(0, 1fr));
      }
      .playback {
        grid-template-columns: 1fr;
        gap: 12px;
      }
    }
  `;
	updated() {
		let e = this.renderRoot.querySelector("#pattern-motion");
		e && (e.value = this._draft.pattern.motion);
	}
	willUpdate(e) {
		if (e.has("entityKey") || e.has("preset") || e.has("duplicate")) {
			this._sequence++, this._origin = this.preset && !this.duplicate ? structuredClone(this.preset) : void 0;
			let e = this.preset?.pattern ? Ge(this.preset.pattern) : Ke();
			if (this._draft = {
				name: this.preset?.name || "",
				pattern: e,
				palette: [...e.palette || new Set(e.pixels)],
				...this.preset?.brightness == null ? {} : { brightness: this.preset.brightness }
			}, this.preset || (this._draft.palette = [
				0,
				255,
				60,
				120
			]), this.duplicate) {
				let e = (this.preset?.name || "Pattern").slice(0, 48), t = e + " copy", n = 2;
				for (; this.presets.some((e) => e.name.toLowerCase() === t.toLowerCase());) t = e + " copy " + n++;
				this._draft.name = t;
			}
			this._initial = JSON.stringify(this._draft), this._past = [], this._future = [], this._brush = this._draft.palette[0], this._inputColor = J(this._brush), this._busy = !1, this._error = "", this._playing = !1, this._discard = !1;
		}
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._sequence++;
	}
	_change(e) {
		this._past.push(kt(this._draft)), this._past.length > 50 && this._past.shift(), this._future = [];
		let t = kt(this._draft);
		e(t), this._draft = t, this._error = "", this._discard = !1, this._playing = !1;
	}
	_history(e = !1) {
		let t = e ? this._future : this._past, n = e ? this._past : this._future;
		t.length && (n.push(kt(this._draft)), this._draft = t.pop(), this._playing = !1, this._discard = !1);
	}
	_close() {
		this._busy || (JSON.stringify(this._draft) !== this._initial && !this._discard ? this._discard = !0 : this.dispatchEvent(new CustomEvent("editor-close", {
			bubbles: !0,
			composed: !0
		})));
	}
	async _save() {
		if (this._busy || this.blocked || !this.execute) return;
		let t = this._draft.name.trim();
		if (!t || t.length > 60) {
			this._error = "Enter a name of 1–60 characters.";
			return;
		}
		if (this.presets.some((e) => e.id !== this._origin?.id && e.name.toLowerCase() === t.toLowerCase())) {
			this._error = "A preset with that name already exists.";
			return;
		}
		if (this._origin && !this.presets.some((e) => e.id === this._origin.id && JSON.stringify(e) === JSON.stringify(this._origin))) {
			this._error = "This preset changed in another client. Reopen it before saving.";
			return;
		}
		let n = ++this._sequence;
		this._busy = !0, this._error = "", this._playing = !1;
		try {
			await this.execute({
				service: "save_pattern",
				data: {
					name: t,
					pattern: {
						...Ge(this._draft.pattern),
						palette: [.../* @__PURE__ */ new Set([...this._draft.palette, ...this._draft.pattern.pixels])]
					},
					...this._origin ? {
						preset_id: this._origin.id,
						expected_pattern: this._origin.pattern
					} : {},
					...this._draft.brightness == null ? {} : { brightness: this._draft.brightness }
				}
			}), n === this._sequence && this.dispatchEvent(new CustomEvent("editor-saved", {
				bubbles: !0,
				composed: !0
			}));
		} catch (t) {
			n === this._sequence && (this._error = e(t, "Could not save pattern"));
		} finally {
			n === this._sequence && (this._busy = !1);
		}
	}
	render() {
		let e = this._draft, t = e.pattern, n = this._busy || this.blocked;
		return E`<div class="heading">
        <button
          class="back"
          aria-label="Back to saved patterns"
          ?disabled=${this._busy}
          @click=${this._close}
        >
          ←
        </button>
        <div>
          <h2>${this._origin ? "Edit pattern" : "Create pattern"}</h2>
          <span class="muted">${this._origin?.name || "New saved pattern"}</span>
        </div>
      </div>
      <label class="field" for="pattern-name"
        >Pattern name<input
          id="pattern-name"
          type="text"
          maxlength="60"
          .value=${Q(e.name)}
          ?disabled=${n}
          @input=${(e) => this._change((t) => {
			t.name = e.target.value;
		})}
      /></label>
      <div class="caption">
        <span>Illustrative preview</span
        ><button
          ?disabled=${t.motion === "still" || t.speed === 0}
          @click=${() => this._playing = !this._playing}
        >
          ${this._playing ? "Pause preview" : "Play preview"}
        </button>
      </div>
      <hf-pattern-preview .pattern=${t} .playing=${this._playing}></hf-pattern-preview>
      <div class="caption"><span>Paint bulbs</span><span>1 → 50</span></div>
      <div class="bulbs" role="group" aria-label="Paint individual bulbs">
        ${t.pixels.map((e, t) => E`<button
              class="bulb"
              style=${`--paint:${J(e)};--paint-ink:${e === 255 || e >= 15 && e <= 95 ? "#202020" : "#fff"}`}
              aria-label=${`Bulb ${t + 1}: ${J(e)}. Paint ${J(this._brush)}.`}
              ?disabled=${n}
              @click=${() => this._change((e) => {
			e.pattern.pixels[t] = this._brush;
		})}
            >
              ${t + 1}
            </button>`)}
      </div>
      <div class="caption">
        <span>Paint color</span><span>Device color ${J(this._brush).toUpperCase()}</span>
      </div>
      <div class="row">
        <div class="palette" role="group" aria-label="Paint palette">
          ${e.palette.map((e) => E`<button
                class="swatch"
                aria-label=${`Paint ${J(e)}`}
                aria-pressed=${String(e === this._brush)}
                ?disabled=${n}
                @click=${() => {
			this._brush = e, this._inputColor = J(e);
		}}
              >
                <span style=${`--paint:${J(e)}`}></span>
              </button>`)}
        </div>
        <label class="custom"
          >Custom<input
            type="color"
            aria-label="Choose a custom paint color"
            .value=${Q(this._inputColor)}
            ?disabled=${n}
            @input=${(e) => {
			this._inputColor = e.target.value, this._brush = qe(this._inputColor);
		}}
        /></label>
        <button
          ?disabled=${n || e.palette.includes(this._brush)}
          @click=${() => this._change((e) => {
			e.palette.push(this._brush);
		})}
        >
          ＋ Add color
        </button>
      </div>
      <p class="muted">
        DIY colors use full-color hues or bright white. The device color above shows the supported
        result.
      </p>
      <div class="row tools">
        <button
          ?disabled=${n}
          @click=${() => this._change((e) => {
			e.pattern.pixels = Array.from({ length: 50 }, (t, n) => e.palette[n % e.palette.length]);
		})}
        >
          Repeat palette</button
        ><button
          ?disabled=${n}
          @click=${() => this._change((e) => {
			e.pattern.pixels.fill(this._brush);
		})}
        >
          Fill</button
        ><button ?disabled=${n || !this._past.length} @click=${() => this._history()}>
          Undo</button
        ><button ?disabled=${n || !this._future.length} @click=${() => this._history(!0)}>
          Redo
        </button>
      </div>
      <div class="playback">
        <label class="field" for="pattern-motion"
          >Playback<select
            id="pattern-motion"
            ?disabled=${n}
            @change=${(e) => this._change((t) => {
			t.pattern.motion = e.target.value;
		})}
          >
            ${Object.entries(Ue).filter(([e]) => this.motions.includes(e)).map(([e, t]) => E`<option value=${e}>${t}</option>`)}
          </select></label
        >
        <div ?hidden=${t.motion === "still"}>
          <div class="speed-head">
            <label for="pattern-speed">Speed</label
            ><output for="pattern-speed">${t.speed === 0 ? "Still · 0%" : t.speed + "%"}</output>
          </div>
          <input
            id="pattern-speed"
            type="range"
            min="0"
            max="100"
            .value=${Q(String(t.speed))}
            ?disabled=${n}
            @input=${(e) => this._change((t) => {
			t.pattern.speed = Number(e.target.value);
		})}
          />
        </div>
      </div>
      <label class="check"
        ><input
          type="checkbox"
          .checked=${Q(e.brightness != null)}
          ?disabled=${n}
          @change=${(e) => this._change((t) => {
			t.brightness = e.target.checked ? this.brightness : void 0;
		})}
        />Include current brightness (${Math.round(this.brightness / 255 * 100)}%)</label
      >
      <p class="error" role="alert">${this._error}</p>
      <footer>
        <span class="muted"
          >${this._discard ? "Discard unsaved changes?" : "Saving leaves the lights unchanged"}</span
        >
        <div class="row">
          ${this._discard ? E`<button @click=${() => this._discard = !1}>Keep editing</button><button @click=${this._close}>Discard changes</button>` : E`<button ?disabled=${this._busy} @click=${this._close}>Cancel</button><button class="primary" ?disabled=${n} @click=${() => void this._save()}>${this._busy ? "Saving…" : this._origin ? "Save changes" : "Save pattern"}</button>`}
        </div>
      </footer>`;
	}
};
customElements.get("hf-pattern-editor") || customElements.define("hf-pattern-editor", At);
// frontend/src/ha/hello-fairy-card.ts
var jt = "0.5.1", Mt = class extends N {
	static properties = {
		hass: { attribute: !1 },
		_config: { state: !0 },
		_pending: { state: !0 },
		_clientError: { state: !0 },
		_failedAction: { state: !0 },
		_tab: { state: !0 },
		_editingPattern: { state: !0 },
		_duplicate: { state: !0 }
	};
	_sequence = 0;
	static styles = s`
    :host {
      display: block;
    }
    ha-card {
      display: block;
    }
    .recall-presets {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }
    .recall-presets[hidden] {
      display: none;
    }
    .recall-presets button {
      min-height: 48px;
      padding: 10px;
      border: 1px solid var(--divider-color, #ccc);
      border-radius: 10px;
      color: var(--primary-text-color, #212121);
      background: var(--secondary-background-color, #eef1f4);
      font: inherit;
      cursor: pointer;
    }
    .recall-presets button:disabled {
      opacity: 0.5;
      cursor: default;
    }
    .recall-presets button:focus-visible {
      outline: 2px solid var(--primary-color, #03a9f4);
      outline-offset: 2px;
    }
  `;
	setConfig(e) {
		if (typeof e?.entity != "string" || !e.entity.startsWith("light.")) throw Error("Choose a light entity");
		if (e.backend !== void 0 && !["hello_fairy", "hello_fairy_ble"].includes(e.backend)) throw Error("Choose a supported backend");
		for (let t of ["preset_entity", "speed_entity"]) if (e[t] !== void 0 && (typeof e[t] != "string" || !e[t].startsWith("number."))) throw Error(`${t} must be a number entity`);
		for (let t of [
			"name",
			"theme_entity",
			"schedule_entity",
			"schedule_label"
		]) if (e[t] != null && typeof e[t] != "string") throw Error(`${t} must be text`);
		[
			"entity",
			"backend",
			"preset_entity",
			"speed_entity"
		].some((t) => this._config?.[t] !== e[t]) && (this._sequence++, this._pending = !1, this._clientError = null, this._failedAction = null, this._tab = "colors", this._editingPattern = void 0, this._duplicate = !1), this._config = { ...e };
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
			this._config.schedule_entity,
			this._config.preset_entity,
			this._config.speed_entity
		].some((e) => e && t.states[e] !== this.hass?.states[e]);
	}
	willUpdate(e) {
		if (!e.has("hass") || !this._clientError || this._pending || !this._config) return;
		let t = e.get("hass"), n = this.hass?.states[this._config.entity];
		n && n !== t?.states[this._config.entity] && ["on", "off"].includes(n.state) && !n.attributes.last_command_error && (this._clientError = null, this._failedAction = null);
	}
	render() {
		if (!this.hass || !this._config) return O;
		let e = this.hass.states[this._config.entity], t = nt(this.hass, this._config), n = this._config.backend !== "hello_fairy_ble", r = tt(this.hass, this._config), i = n ? it(e?.attributes.saved_presets) : [], a = i.find((t) => t.id === e?.attributes.active_preset_id);
		a && (t.name = a.name);
		let o = this._config.entity, s = [
			o,
			this._config.backend || "hello_fairy",
			this._config.preset_entity || "",
			this._config.speed_entity || ""
		].join("|"), c = (e) => n ? this.hass.callService("hello_fairy", e.service, {
			entity_id: o,
			...e.data
		}).then(() => void 0) : Promise.reject(/* @__PURE__ */ Error("Preset editing is unavailable on this backend")), l = e?.attributes.diy_capabilities, u = n && l?.version === 1, d = Array.isArray(l?.motions) ? l.motions.filter((e) => typeof e == "string") : ["still"];
		if (this._editingPattern !== void 0) return E`<ha-card
        ><hf-pattern-editor
          .entityKey=${s}
          .preset=${this._editingPattern}
          .presets=${i}
          .blocked=${t.blocked || !u}
          .motions=${d}
          .brightness=${Number(e?.attributes.brightness || e?.attributes.remembered_state?.brightness || 255)}
          .execute=${c}
          .duplicate=${this._duplicate}
          @editor-close=${() => {
			this._editingPattern = void 0, this._tab = "saved";
		}}
          @editor-saved=${() => {
			this._editingPattern = void 0, this._tab = "saved";
		}}
        ></hf-pattern-editor
      ></ha-card>`;
		let f = this._config.theme_entity ? this.hass.states[this._config.theme_entity]?.state : void 0, p = this._config.schedule_entity ? this.hass.states[this._config.schedule_entity] : void 0, m = [];
		f && !["unknown", "unavailable"].includes(f) && m.push(`${f} theme`), p && m.push(p.state === "on" ? this._config.schedule_label || "Schedule enabled" : p.state === "off" ? "Schedule paused" : "Schedule unavailable");
		let h = e?.attributes.friendly_name, g = !t.blocked && t.state !== "unknown" && !t.error && !this._pending && t.lastCommand?.result !== "pending";
		return E`<ha-card
      ><hf-light-controls
        .name=${this._config.name || (typeof h == "string" ? h : "Hello Fairy")}
        .model=${t}
        .tab=${this._tab || "colors"}
        .entityKey=${s}
        .supportsPresets=${n ? Array.isArray(e?.attributes.saved_presets) : r.length > 0}
        .canEditPresets=${n}
        .canSave=${g}
        @tab-selected=${(e) => this._tab = e.detail}
        @save-current=${() => this.renderRoot.querySelector("hf-saved-presets")?.openSave()}
        .pending=${!!this._pending || t.lastCommand?.result === "pending"}
        .error=${this._clientError || t.error}
        .canRetry=${!t.blocked && !!this._failedAction}
        .footer=${m.join(" · ")}
        @light-action=${(e) => void this._send(e.detail)}
        @retry-command=${() => {
			this._failedAction && this._send(this._failedAction);
		}}
        @show-details=${() => this.dispatchEvent(new CustomEvent("hass-more-info", {
			detail: { entityId: this._config?.entity },
			bubbles: !0,
			composed: !0
		}))}
        >${n && Array.isArray(e?.attributes.saved_presets) ? E`<hf-saved-presets
                slot="saved-presets"
                .entityKey=${s}
                .compact=${!0}
                .libraryVisible=${this._tab === "saved"}
                .presets=${i}
                .activeId=${t.error || t.state === "unknown" ? null : a?.id}
                .blocked=${t.blocked}
                .canSave=${g}
                .supportsDiy=${u}
                .execute=${c}
                @create-pattern=${() => {
			this._editingPattern = null, this._duplicate = !1;
		}}
                @edit-pattern=${(e) => {
			We(e.detail.pattern) && (this._editingPattern = e.detail, this._duplicate = !1);
		}}
                @duplicate-pattern=${(e) => {
			We(e.detail.pattern) && (this._editingPattern = e.detail, this._duplicate = !0);
		}}
              ></hf-saved-presets>` : r.length ? E`<div
                  slot="saved-presets"
                  class="recall-presets"
                  ?hidden=${this._tab !== "saved"}
                >
                  ${r.map((e) => E`<button
                        type="button"
                        data-recall=${e.id}
                        ?disabled=${t.blocked || !!this._pending}
                        @click=${() => void this._send({
			domain: "hello_fairy_ble",
			service: "recall_preset",
			data: { preset_id: e.id }
		})}
                      >
                        ${e.name}
                      </button>`)}
                </div>` : O}</hf-light-controls
      ></ha-card
    >`;
	}
	async _send(t) {
		if (!this.hass || !this._config || nt(this.hass, this._config).blocked) return;
		let n = ++this._sequence;
		this._pending = !0, this._clientError = null, this._failedAction = null;
		try {
			await rt(this.hass, this._config, t);
		} catch (r) {
			if (n !== this._sequence) return;
			this._clientError = e(r), this._failedAction = structuredClone(t);
		} finally {
			n === this._sequence && (this._pending = !1);
		}
	}
};
customElements.get("hello-fairy-card") || customElements.define("hello-fairy-card", Mt), window.customCards = window.customCards || [], window.customCards.some((e) => e.type === "hello-fairy-card") || window.customCards.push({
	type: "hello-fairy-card",
	name: "Hello Fairy",
	description: "Color swatches, patterns and custom color controls"
});
export { jt as CARD_VERSION, Mt as HelloFairyCard };
