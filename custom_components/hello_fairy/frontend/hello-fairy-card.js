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
})(e) : e, { is: l, defineProperty: u, getOwnPropertyDescriptor: d, getOwnPropertyNames: f, getOwnPropertySymbols: p, getPrototypeOf: m } = Object, h = globalThis, ee = h.trustedTypes, te = ee ? ee.emptyScript : "", ne = h.reactiveElementPolyfillSupport, g = (e, t) => e, re = {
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
}, ie = (e, t) => !l(e, t), ae = {
	attribute: !0,
	type: String,
	converter: re,
	reflect: !1,
	useDefault: !1,
	hasChanged: ie
};
Symbol.metadata ??= Symbol("metadata"), h.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
var _ = class extends HTMLElement {
	static addInitializer(e) {
		this._$Ei(), (this.l ??= []).push(e);
	}
	static get observedAttributes() {
		return this.finalize(), this._$Eh && [...this._$Eh.keys()];
	}
	static createProperty(e, t = ae) {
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
		return this.elementProperties.get(e) ?? ae;
	}
	static _$Ei() {
		if (this.hasOwnProperty(g("elementProperties"))) return;
		let e = m(this);
		e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
	}
	static finalize() {
		if (this.hasOwnProperty(g("finalized"))) return;
		if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(g("properties"))) {
			let e = this.properties, t = [...f(e), ...p(e)];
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
_.elementStyles = [], _.shadowRootOptions = { mode: "open" }, _[g("elementProperties")] = /* @__PURE__ */ new Map(), _[g("finalized")] = /* @__PURE__ */ new Map(), ne?.({ ReactiveElement: _ }), (h.reactiveElementVersions ??= []).push("2.1.2");
// node_modules/lit-html/lit-html.js
var oe = globalThis, se = (e) => e, v = oe.trustedTypes, ce = v ? v.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, le = "$lit$", y = `lit$${Math.random().toFixed(9).slice(2)}$`, ue = "?" + y, de = `<${ue}>`, b = document, x = () => b.createComment(""), S = (e) => e === null || typeof e != "object" && typeof e != "function", C = Array.isArray, fe = (e) => C(e) || typeof e?.[Symbol.iterator] == "function", w = "[ 	\n\f\r]", T = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, pe = /-->/g, me = />/g, E = RegExp(`>|${w}(?:([^\\s"'>=/]+)(${w}*=${w}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`, "g"), he = /'/g, ge = /"/g, _e = /^(?:script|style|textarea|title)$/i, D = ((e) => (t, ...n) => ({
	_$litType$: e,
	strings: t,
	values: n
}))(1), O = Symbol.for("lit-noChange"), k = Symbol.for("lit-nothing"), ve = /* @__PURE__ */ new WeakMap(), A = b.createTreeWalker(b, 129);
function ye(e, t) {
	if (!C(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
	return ce === void 0 ? t : ce.createHTML(t);
}
var be = (e, t) => {
	let n = e.length - 1, r = [], i, a = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = T;
	for (let t = 0; t < n; t++) {
		let n = e[t], s, c, l = -1, u = 0;
		for (; u < n.length && (o.lastIndex = u, c = o.exec(n), c !== null);) u = o.lastIndex, o === T ? c[1] === "!--" ? o = pe : c[1] === void 0 ? c[2] === void 0 ? c[3] !== void 0 && (o = E) : (_e.test(c[2]) && (i = RegExp("</" + c[2], "g")), o = E) : o = me : o === E ? c[0] === ">" ? (o = i ?? T, l = -1) : c[1] === void 0 ? l = -2 : (l = o.lastIndex - c[2].length, s = c[1], o = c[3] === void 0 ? E : c[3] === "\"" ? ge : he) : o === ge || o === he ? o = E : o === pe || o === me ? o = T : (o = E, i = void 0);
		let d = o === E && e[t + 1].startsWith("/>") ? " " : "";
		a += o === T ? n + de : l >= 0 ? (r.push(s), n.slice(0, l) + le + n.slice(l) + y + d) : n + y + (l === -2 ? t : d);
	}
	return [ye(e, a + (e[n] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), r];
}, xe = class e {
	constructor({ strings: t, _$litType$: n }, r) {
		let i;
		this.parts = [];
		let a = 0, o = 0, s = t.length - 1, c = this.parts, [l, u] = be(t, n);
		if (this.el = e.createElement(l, r), A.currentNode = this.el.content, n === 2 || n === 3) {
			let e = this.el.content.firstChild;
			e.replaceWith(...e.childNodes);
		}
		for (; (i = A.nextNode()) !== null && c.length < s;) {
			if (i.nodeType === 1) {
				if (i.hasAttributes()) for (let e of i.getAttributeNames()) if (e.endsWith(le)) {
					let t = u[o++], n = i.getAttribute(e).split(y), r = /([.?@])?(.*)/.exec(t);
					c.push({
						type: 1,
						index: a,
						name: r[2],
						strings: n,
						ctor: r[1] === "." ? Ce : r[1] === "?" ? we : r[1] === "@" ? Te : N
					}), i.removeAttribute(e);
				} else e.startsWith(y) && (c.push({
					type: 6,
					index: a
				}), i.removeAttribute(e));
				if (_e.test(i.tagName)) {
					let e = i.textContent.split(y), t = e.length - 1;
					if (t > 0) {
						i.textContent = v ? v.emptyScript : "";
						for (let n = 0; n < t; n++) i.append(e[n], x()), A.nextNode(), c.push({
							type: 2,
							index: ++a
						});
						i.append(e[t], x());
					}
				}
			} else if (i.nodeType === 8) {
				if (i.data === ue) c.push({
					type: 2,
					index: a
				});
				else {
					let e = -1;
					for (; (e = i.data.indexOf(y, e + 1)) !== -1;) c.push({
						type: 7,
						index: a
					}), e += y.length - 1;
				}
			}
			a++;
		}
	}
	static createElement(e, t) {
		let n = b.createElement("template");
		return n.innerHTML = e, n;
	}
};
function j(e, t, n = e, r) {
	if (t === O) return t;
	let i = r === void 0 ? n._$Cl : n._$Co?.[r], a = S(t) ? void 0 : t._$litDirective$;
	return i?.constructor !== a && (i?._$AO?.(!1), a === void 0 ? i = void 0 : (i = new a(e), i._$AT(e, n, r)), r === void 0 ? n._$Cl = i : (n._$Co ??= [])[r] = i), i !== void 0 && (t = j(e, i._$AS(e, t.values), i, r)), t;
}
var Se = class {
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
		let { el: { content: t }, parts: n } = this._$AD, r = (e?.creationScope ?? b).importNode(t, !0);
		A.currentNode = r;
		let i = A.nextNode(), a = 0, o = 0, s = n[0];
		for (; s !== void 0;) {
			if (a === s.index) {
				let t;
				s.type === 2 ? t = new M(i, i.nextSibling, this, e) : s.type === 1 ? t = new s.ctor(i, s.name, s.strings, this, e) : s.type === 6 && (t = new Ee(i, this, e)), this._$AV.push(t), s = n[++o];
			}
			a !== s?.index && (i = A.nextNode(), a++);
		}
		return A.currentNode = b, r;
	}
	p(e) {
		let t = 0;
		for (let n of this._$AV) n !== void 0 && (n.strings === void 0 ? n._$AI(e[t]) : (n._$AI(e, n, t), t += n.strings.length - 2)), t++;
	}
}, M = class e {
	get _$AU() {
		return this._$AM?._$AU ?? this._$Cv;
	}
	constructor(e, t, n, r) {
		this.type = 2, this._$AH = k, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = n, this.options = r, this._$Cv = r?.isConnected ?? !0;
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
		e = j(this, e, t), S(e) ? e === k || e == null || e === "" ? (this._$AH !== k && this._$AR(), this._$AH = k) : e !== this._$AH && e !== O && this._(e) : e._$litType$ === void 0 ? e.nodeType === void 0 ? fe(e) ? this.k(e) : this._(e) : this.T(e) : this.$(e);
	}
	O(e) {
		return this._$AA.parentNode.insertBefore(e, this._$AB);
	}
	T(e) {
		this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
	}
	_(e) {
		this._$AH !== k && S(this._$AH) ? this._$AA.nextSibling.data = e : this.T(b.createTextNode(e)), this._$AH = e;
	}
	$(e) {
		let { values: t, _$litType$: n } = e, r = typeof n == "number" ? this._$AC(e) : (n.el === void 0 && (n.el = xe.createElement(ye(n.h, n.h[0]), this.options)), n);
		if (this._$AH?._$AD === r) this._$AH.p(t);
		else {
			let e = new Se(r, this), n = e.u(this.options);
			e.p(t), this.T(n), this._$AH = e;
		}
	}
	_$AC(e) {
		let t = ve.get(e.strings);
		return t === void 0 && ve.set(e.strings, t = new xe(e)), t;
	}
	k(t) {
		C(this._$AH) || (this._$AH = [], this._$AR());
		let n = this._$AH, r, i = 0;
		for (let a of t) i === n.length ? n.push(r = new e(this.O(x()), this.O(x()), this, this.options)) : r = n[i], r._$AI(a), i++;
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
}, N = class {
	get tagName() {
		return this.element.tagName;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	constructor(e, t, n, r, i) {
		this.type = 1, this._$AH = k, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = i, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(/* @__PURE__ */ new String()), this.strings = n) : this._$AH = k;
	}
	_$AI(e, t = this, n, r) {
		let i = this.strings, a = !1;
		if (i === void 0) e = j(this, e, t, 0), a = !S(e) || e !== this._$AH && e !== O, a && (this._$AH = e);
		else {
			let r = e, o, s;
			for (e = i[0], o = 0; o < i.length - 1; o++) s = j(this, r[n + o], t, o), s === O && (s = this._$AH[o]), a ||= !S(s) || s !== this._$AH[o], s === k ? e = k : e !== k && (e += (s ?? "") + i[o + 1]), this._$AH[o] = s;
		}
		a && !r && this.j(e);
	}
	j(e) {
		e === k ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
	}
}, Ce = class extends N {
	constructor() {
		super(...arguments), this.type = 3;
	}
	j(e) {
		this.element[this.name] = e === k ? void 0 : e;
	}
}, we = class extends N {
	constructor() {
		super(...arguments), this.type = 4;
	}
	j(e) {
		this.element.toggleAttribute(this.name, !!e && e !== k);
	}
}, Te = class extends N {
	constructor(e, t, n, r, i) {
		super(e, t, n, r, i), this.type = 5;
	}
	_$AI(e, t = this) {
		if ((e = j(this, e, t, 0) ?? k) === O) return;
		let n = this._$AH, r = e === k && n !== k || e.capture !== n.capture || e.once !== n.once || e.passive !== n.passive, i = e !== k && (n === k || r);
		r && this.element.removeEventListener(this.name, this, n), i && this.element.addEventListener(this.name, this, e), this._$AH = e;
	}
	handleEvent(e) {
		typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
	}
}, Ee = class {
	constructor(e, t, n) {
		this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = n;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AI(e) {
		j(this, e);
	}
}, De = {
	M: le,
	P: y,
	A: ue,
	C: 1,
	L: be,
	R: Se,
	D: fe,
	V: j,
	I: M,
	H: N,
	N: we,
	U: Te,
	B: Ce,
	F: Ee
};
(0, oe.litHtmlPolyfillSupport)?.(xe, M), (oe.litHtmlVersions ??= []).push("3.3.3");
var Oe = (e, t, n) => {
	let r = n?.renderBefore ?? t, i = r._$litPart$;
	if (i === void 0) {
		let e = n?.renderBefore ?? null;
		r._$litPart$ = i = new M(t.insertBefore(x(), e), e, void 0, n ?? {});
	}
	return i._$AI(e), i;
}, P = globalThis, F = class extends _ {
	constructor() {
		super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
	}
	createRenderRoot() {
		let e = super.createRenderRoot();
		return this.renderOptions.renderBefore ??= e.firstChild, e;
	}
	update(e) {
		let t = this.render();
		this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = Oe(t, this.renderRoot, this.renderOptions);
	}
	connectedCallback() {
		super.connectedCallback(), this._$Do?.setConnected(!0);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._$Do?.setConnected(!1);
	}
	render() {
		return O;
	}
};
F._$litElement$ = !0, F.finalized = !0, P.litElementHydrateSupport?.({ LitElement: F }), (0, P.litElementPolyfillSupport)?.({ LitElement: F }), (P.litElementVersions ??= []).push("4.2.2");
// frontend/src/domain/colors.ts
function ke(e) {
	if (!/^#[0-9a-f]{6}$/i.test(e)) throw Error("Expected a six-digit color");
	let [t, n, r] = [
		1,
		3,
		5
	].map((t) => parseInt(e.slice(t, t + 2), 16) / 255), i = Math.max(t, n, r), a = i - Math.min(t, n, r), o = 0;
	return a && (o = i === t ? (n - r) / a % 6 : i === n ? (r - t) / a + 2 : (t - n) / a + 4, o = (o * 60 + 360) % 360), [Math.round(o * 10) / 10, i ? Math.round(a / i * 1e3) / 10 : 0];
}
function I([e, t], n = 100) {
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
function Ae(e) {
	let t = ke(e), n = Math.max(...[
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
function je(e, t, n = 1) {
	if (e[1] <= n && t[1] <= n) return !0;
	let r = Math.abs(e[0] - t[0]) % 360;
	return Math.min(r, 360 - r) <= n && Math.abs(e[1] - t[1]) <= n;
}
// frontend/src/domain/presets.ts
var Me = "Christmas Red & White", L = Object.freeze([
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
		name: Me,
		effect: Me
	}
].map((e) => Object.freeze({
	...e,
	color: e.hs ? I(e.hs) : void 0
})));
function Ne(e) {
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
var R = "#ff1824", z = "#37ff26", B = "#3038ff", V = "#ffffff", H = "#ff6a14", U = "#ffec28", Pe = "#30e8ff", W = "#ae27ff", G = [
	R,
	z,
	B,
	U,
	Pe,
	W,
	V
], Fe = [
	[
		"wipe",
		G,
		"Multicolor wipe"
	],
	[
		"comet",
		G,
		"Color trail"
	],
	[
		"steps",
		G,
		"Flashing colors"
	],
	[
		"breathe",
		G,
		"Fading colors"
	],
	[
		"steps",
		G,
		"Stepped colors"
	],
	[
		"sparkle",
		G,
		"Color sparkles"
	],
	[
		"sparkle",
		[V, W],
		"White with color accents"
	],
	[
		"sparkle",
		[B, W],
		"Blue with color accents"
	],
	[
		"wipe",
		[R, V],
		"Red / white wipe"
	],
	[
		"gradient",
		G,
		"Full-string color fade"
	],
	[
		"comet",
		[
			R,
			z,
			V
		],
		"Red / green / white trail"
	],
	[
		"sparkle",
		[R, V],
		"Red with pale accents"
	],
	[
		"sparkle",
		[z, V],
		"Green with pale accents"
	],
	[
		"sparkle",
		[B, V],
		"Blue with pale accents"
	],
	[
		"wipe",
		[R, W],
		"Red / purple wipe"
	],
	[
		"sparkle",
		[U, V],
		"Yellow with pale accents"
	],
	[
		"breathe",
		G,
		"Breathing colors"
	],
	[
		"comet",
		[R, z],
		"Red / green chase"
	],
	[
		"comet",
		[R, V],
		"Red / white chase"
	],
	[
		"comet",
		[H, W],
		"Orange / purple chase"
	],
	[
		"breathe",
		[V],
		"White fade"
	],
	[
		"comet",
		[
			R,
			U,
			z,
			H,
			B
		],
		"Multicolor chase"
	],
	[
		"gradient",
		[
			R,
			H,
			U,
			z,
			Pe,
			B,
			W
		],
		"Rainbow flow"
	],
	[
		"comet",
		G,
		"Short color trail"
	],
	[
		"wipe",
		[B, U],
		"Blue / yellow wipe"
	],
	[
		"sparkle",
		[z, V],
		"Green accents"
	],
	[
		"wipe",
		G,
		"Color blocks"
	],
	[
		"sparkle",
		[H, ...G],
		"Orange with color accents"
	],
	[
		"wipe",
		[W, V],
		"Purple / white wipe"
	],
	[
		"trail",
		[H, R],
		"Orange / red trail"
	],
	[
		"trail",
		[B, V],
		"Blue / white trail"
	],
	[
		"trail",
		[R, z],
		"Red / green trail"
	],
	[
		"trail",
		[H, R],
		"Orange / red sweep"
	],
	[
		"trail",
		[B, V],
		"Blue / white sweep"
	],
	[
		"trail",
		[z, R],
		"Green / red sweep"
	],
	[
		"trail",
		[R, B],
		"Red with blue accents"
	],
	[
		"trail",
		[B, V],
		"Blue with pale accents"
	],
	[
		"trail",
		[z, R],
		"Green with red accents"
	],
	[
		"alternate",
		[
			R,
			V,
			B
		],
		"Red / white / blue"
	],
	[
		"alternate",
		[R, H],
		"Red / orange"
	],
	[
		"alternate",
		[B, V],
		"Blue / white"
	],
	[
		"alternate",
		[R, z],
		"Red / green"
	],
	[
		"trail",
		[V, R],
		"White / red trail"
	],
	[
		"trail",
		[V, B],
		"White / blue trail"
	],
	[
		"trail",
		[R, H],
		"Red / orange trail"
	],
	[
		"trail",
		[Pe, V],
		"Cyan / white trail"
	],
	[
		"trail",
		[z, V],
		"Green / white trail"
	],
	[
		"trail",
		[H, V],
		"Orange / white trail"
	],
	[
		"wipe",
		[z, V],
		"Green / white wipe"
	],
	[
		"wipe",
		[R, B],
		"Red / blue wipe"
	],
	[
		"wipe",
		[W, V],
		"Purple / white sweep"
	],
	[
		"wipe",
		[z, V],
		"Green / white sweep"
	],
	[
		"wipe",
		[H, V],
		"Orange / white wipe"
	],
	[
		"wipe",
		[U, V],
		"Gold / white wipe"
	],
	[
		"wipe",
		[R, V],
		"Red / white sweep"
	],
	[
		"sparkle",
		[B],
		"Blue sparkles"
	],
	[
		"sparkle",
		[V],
		"White sparkles"
	],
	[
		"sparkle",
		[H],
		"Orange sparkles"
	]
], K = Object.freeze(Fe.map(([e, t, n], r) => Object.freeze({
	id: r + 1,
	motion: e,
	colors: Object.freeze([...t]),
	label: n,
	approximate: !0
})));
function q(e) {
	return typeof e != "string" || !/^Scene (0[1-9]|[1-4]\d|5[0-8])$/.test(e) ? null : Number(e.slice(6));
}
function Ie(e) {
	if (!Number.isInteger(e) || e < 1 || e > 58) throw Error("Unknown app scene");
	return `Scene ${String(e).padStart(2, "0")}`;
}
var J = (e, t) => (e % t + t) % t, Le = (e) => [
	parseInt(e.slice(1, 3), 16),
	parseInt(e.slice(3, 5), 16),
	parseInt(e.slice(5, 7), 16)
];
function Re(e, t, n = 54, r = 32) {
	if (!Number.isFinite(t) || !Number.isFinite(n) || !Number.isInteger(r) || r < 2 || r > 100) throw Error("Invalid preview clock, speed or bulb count");
	let i = e.colors.map(Le), a = Math.max(0, t) * (.2 + Math.min(100, Math.max(1, n)) / 100 * 1.5), o = (e) => i[J(Math.floor(e), i.length)];
	return Array.from({ length: r }, (t, n) => {
		let s = o(0), c = 1;
		switch (e.motion) {
			case "wipe":
				s = o(Math.floor(a / 2) + +(n / r < J(a / 2, 1)));
				break;
			case "comet": {
				s = o(n + Math.floor(a / 3));
				let e = J(a * r / 2 - n, r);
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
				let t = e.id === 10 ? a / 3 : n * i.length / r + a, c = J(t, 1), l = o(t), u = o(t + 1);
				s = l.map((e, t) => Math.round(e * (1 - c) + u[t] * c));
				break;
			}
			case "trail":
				s = J(a * r / 3 - n, r) < r * .2 ? o(1) : o(0);
				break;
			case "alternate": s = o(n + Math.floor(a * 2));
		}
		return [...s, c];
	});
}
// frontend/src/domain/light-state.ts
function ze(e) {
	return Array.isArray(e) && e.length === 2 && e.every((e) => typeof e == "number" && Number.isFinite(e)) && e[0] >= 0 && e[0] <= 360 && e[1] >= 0 && e[1] <= 100;
}
function Be(e) {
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
	} : void 0, i = t.remembered_state && typeof t.remembered_state == "object" ? t.remembered_state : {}, a = e.state === "on", o = (a ? t.effect : i.effect) ?? i.effect, s = typeof o == "string" && o ? o : "Solid", c = q(s), l = t.scene_speed ?? i.scene_speed, u = (a ? t.hs_color : i.hs_color) ?? i.hs_color, d = ze(u) ? u : [0, 0], f = (a ? t.brightness : i.brightness) ?? i.brightness, p = typeof f == "number" && Number.isFinite(f) ? Math.max(0, Math.min(255, f)) : 255, m = s === "Solid" ? L.find((e) => e.hs && je(e.hs, d)) : L.find((e) => e.effect === s);
	return {
		exists: !0,
		lastCommand: r,
		blocked: e.state === "unavailable",
		state: e.state,
		isOn: a,
		effect: s,
		sceneId: c,
		sceneSpeed: typeof l == "number" && Number.isInteger(l) && l >= 1 && l <= 100 ? l : 54,
		scenePaused: !!(c && a && (t.scene_paused ?? i.scene_paused) === !0),
		supportedScenes: Array.isArray(t.effect_list) ? t.effect_list.map(q).filter((e) => e !== null) : [],
		description: c ? K[c - 1].label : s === "Christmas Red & White" ? "Alternating red and bright white" : "Solid color",
		hs: d,
		level: Math.max(1, Math.round(p / 255 * 100)),
		preset: m?.id || null,
		name: m?.name || (s === "Solid" ? "Custom color" : s),
		hex: I(d, p / 255 * 100),
		error: typeof t.last_command_error == "string" && t.last_command_error || null,
		supportsPattern: Array.isArray(t.effect_list) && t.effect_list.includes("Christmas Red & White")
	};
}
// frontend/src/domain/saved-presets.ts
function Ve(e) {
	return Array.isArray(e) ? e.filter((e) => !(!e || typeof e != "object" || typeof e.id != "string" || !e.id || typeof e.name != "string" || !e.name.trim() || e.name.length > 60 || !["Solid", "Christmas Red & White"].includes(e.effect) && !q(e.effect) || q(e.effect) && (!Number.isInteger(e.scene_speed) || e.scene_speed < 1 || e.scene_speed > 100) || e.brightness != null && (!Number.isInteger(e.brightness) || e.brightness < 1 || e.brightness > 255) || e.effect === "Solid" && (!Array.isArray(e.hs_color) || e.hs_color.length !== 2 || !e.hs_color.every((e) => typeof e == "number" && Number.isFinite(e)) || e.hs_color[0] < 0 || e.hs_color[0] > 360 || e.hs_color[1] < 0 || e.hs_color[1] > 100))) : [];
}
// node_modules/lit-html/directive.js
var Y = {
	ATTRIBUTE: 1,
	CHILD: 2,
	PROPERTY: 3,
	BOOLEAN_ATTRIBUTE: 4,
	EVENT: 5,
	ELEMENT: 6
}, He = (e) => (...t) => ({
	_$litDirective$: e,
	values: t
}), Ue = class {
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
}, { I: We } = De, Ge = (e) => e, Ke = (e) => e.strings === void 0, qe = () => document.createComment(""), X = (e, t, n) => {
	let r = e._$AA.parentNode, i = t === void 0 ? e._$AB : t._$AA;
	if (n === void 0) n = new We(r.insertBefore(qe(), i), r.insertBefore(qe(), i), e, e.options);
	else {
		let t = n._$AB.nextSibling, a = n._$AM, o = a !== e;
		if (o) {
			let t;
			n._$AQ?.(e), n._$AM = e, n._$AP !== void 0 && (t = e._$AU) !== a._$AU && n._$AP(t);
		}
		if (t !== i || o) {
			let e = n._$AA;
			for (; e !== t;) {
				let t = Ge(e).nextSibling;
				Ge(r).insertBefore(e, i), e = t;
			}
		}
	}
	return n;
}, Z = (e, t, n = e) => (e._$AI(t, n), e), Je = {}, Ye = (e, t = Je) => e._$AH = t, Xe = (e) => e._$AH, Ze = (e) => {
	e._$AR(), e._$AA.remove();
}, Q = He(class extends Ue {
	constructor(e) {
		if (super(e), e.type !== Y.PROPERTY && e.type !== Y.ATTRIBUTE && e.type !== Y.BOOLEAN_ATTRIBUTE) throw Error("The `live` directive is not allowed on child or event bindings");
		if (!Ke(e)) throw Error("`live` bindings can only contain a single expression");
	}
	render(e) {
		return e;
	}
	update(e, [t]) {
		if (t === O || t === k) return t;
		let n = e.element, r = e.name;
		if (e.type === Y.PROPERTY) {
			if (t === n[r]) return O;
		} else if (e.type === Y.BOOLEAN_ATTRIBUTE) {
			if (!!t === n.hasAttribute(r)) return O;
		} else if (e.type === Y.ATTRIBUTE && n.getAttribute(r) === t + "") return O;
		return Ye(e), t;
	}
}), Qe = "M12,2L1,21H23M12,6L19.53,19H4.47M11,10V14H13V10M11,16V18H13V16", $e = "M12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22C6.47,22 2,17.5 2,12A10,10 0 0,1 12,2M12.5,7V12.25L17,14.92L16.25,16.15L11,13V7H12.5Z", et = "M12,2A7,7 0 0,1 19,9C19,11.38 17.81,13.47 16,14.74V17A1,1 0 0,1 15,18H9A1,1 0 0,1 8,17V14.74C6.19,13.47 5,11.38 5,9A7,7 0 0,1 12,2M9,21V20H15V21A1,1 0 0,1 14,22H10A1,1 0 0,1 9,21M12,4A5,5 0 0,0 7,9C7,11.05 8.23,12.81 10,13.58V16H14V13.58C15.77,12.81 17,11.05 17,9A5,5 0 0,0 12,4Z", tt = "M12,22A10,10 0 0,1 2,12A10,10 0 0,1 12,2C17.5,2 22,6 22,11A6,6 0 0,1 16,17H14.2C13.9,17 13.7,17.2 13.7,17.5C13.7,17.6 13.8,17.7 13.8,17.8C14.2,18.3 14.4,18.9 14.4,19.5C14.5,20.9 13.4,22 12,22M12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20C12.3,20 12.5,19.8 12.5,19.5C12.5,19.3 12.4,19.2 12.4,19.1C12,18.6 11.8,18.1 11.8,17.5C11.8,16.1 12.9,15 14.3,15H16A4,4 0 0,0 20,11C20,7.1 16.4,4 12,4M6.5,10C7.3,10 8,10.7 8,11.5C8,12.3 7.3,13 6.5,13C5.7,13 5,12.3 5,11.5C5,10.7 5.7,10 6.5,10M9.5,6C10.3,6 11,6.7 11,7.5C11,8.3 10.3,9 9.5,9C8.7,9 8,8.3 8,7.5C8,6.7 8.7,6 9.5,6M14.5,6C15.3,6 16,6.7 16,7.5C16,8.3 15.3,9 14.5,9C13.7,9 13,8.3 13,7.5C13,6.7 13.7,6 14.5,6M17.5,10C18.3,10 19,10.7 19,11.5C19,12.3 18.3,13 17.5,13C16.7,13 16,12.3 16,11.5C16,10.7 16.7,10 17.5,10Z", nt = "M16.56,5.44L15.11,6.89C16.84,7.94 18,9.83 18,12A6,6 0 0,1 12,18A6,6 0 0,1 6,12C6,9.83 7.16,7.94 8.88,6.88L7.44,5.44C5.36,6.88 4,9.28 4,12A8,8 0 0,0 12,20A8,8 0 0,0 20,12C20,9.28 18.64,6.88 16.56,5.44M13,3H11V13H13", rt = ":host{color:var(--primary-text-color,#212121);--hf-accent:var(--primary-color,#03a9f4);--hf-muted:var(--secondary-text-color,#656565);--hf-line:var(--divider-color,#dedede);font-family:var(--paper-font-body1_-_font-family,Roboto, Arial, sans-serif);display:block}*{box-sizing:border-box}:host{padding:20px}[hidden]{display:none!important}button,input{font:inherit}button{cursor:pointer;touch-action:manipulation}button:disabled,input:disabled{cursor:default;opacity:.4}button:focus-visible,input:focus-visible{outline:2px solid var(--hf-accent);outline-offset:3px}.heading{align-items:center;gap:12px;margin-bottom:22px;display:flex}.bulb{color:var(--state-light-active-color,#d49b00);width:26px;height:26px}.identity{flex:1;min-width:0}h2{overflow-wrap:anywhere;margin:0 0 4px;font-size:17px;font-weight:500;line-height:1.4}.status{color:var(--hf-muted);font-size:13px;line-height:1.5}.power{width:46px;height:46px;color:var(--hf-muted);background:var(--secondary-background-color,#f0f1f3);border:0;border-radius:50%;flex-shrink:0;place-items:center;display:grid}.power[aria-pressed=true]{color:var(--hf-accent);background:color-mix(in srgb, var(--hf-accent) 14%, transparent)}.brightness-header{justify-content:space-between;align-items:center;gap:12px;font-size:14px;display:flex}output{font-variant-numeric:tabular-nums;color:var(--hf-muted)}input[type=range]{width:100%;height:42px;accent-color:var(--hf-accent);margin:0 0 14px}h3{margin:0 0 14px;font-size:14px;font-weight:500;line-height:1.5}.custom{border:1px solid var(--hf-line);cursor:pointer;border-radius:10px;align-items:center;gap:10px;min-height:50px;padding:9px 12px;font-size:14px;display:flex}.custom>span{flex:1}input[type=color]{border:1px solid var(--hf-line);background:var(--card-background-color,#fff);cursor:pointer;border-radius:6px;width:44px;height:36px;padding:2px}.footer{color:var(--hf-muted);align-items:center;gap:8px;margin-top:16px;font-size:12px;line-height:1.6;display:flex}.footer svg{width:17px;height:17px}.error{background:color-mix(in srgb, var(--error-color,#db4437) 12%, transparent);color:var(--error-color,#db4437);border-radius:9px;align-items:center;gap:8px;margin-top:14px;padding:10px 12px;font-size:13px;line-height:1.5;display:flex}.error>span{overflow-wrap:anywhere;flex:1;min-width:0}.error svg{width:20px;height:20px}.retry{color:inherit;background:0 0;border:0;min-height:44px;padding:0 4px;font-weight:500}.details{min-height:44px;color:var(--hf-accent);background:0 0;border:0;margin:12px auto -4px;padding:8px 12px;font-size:13px;display:block}.command-diagnostics{color:var(--secondary-text-color,#666);overflow-wrap:anywhere;margin-top:16px;font-size:13px}.command-diagnostics summary{cursor:pointer;padding-block:10px}.command-diagnostics p{margin:6px 0}@media (max-width:350px){:host{padding:16px}.heading{gap:8px}}hf-color-swatches{margin-bottom:20px}svg{fill:currentColor;flex-shrink:0;width:24px;height:24px}.selection-description{color:var(--hf-muted);overflow-wrap:anywhere;margin-top:3px;font-size:13px;line-height:1.5}.tabs{border-bottom:1px solid var(--hf-line);margin-bottom:20px;display:flex}.tab{min-height:44px;color:var(--hf-muted);background:0 0;border:0;border-bottom:2px solid #0000;flex:1;padding:12px 5px;font-size:14px}.tab[aria-selected=true]{color:var(--hf-accent);border-bottom-color:var(--hf-accent);font-weight:500}.levels{gap:20px;display:flex}.levels>div{flex:1;min-width:0}.panel-actions{flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin-top:16px;display:flex}.panel-actions:empty{display:none}.scene-pause{border:1px solid var(--hf-line);background:0 0;border-radius:9px;min-height:44px;padding:8px 12px}.save-current{min-height:44px;color:var(--hf-accent);background:0 0;border:0;margin-left:auto;padding:6px 0;font-size:14px}.scene-note{color:var(--hf-muted);margin:4px 0 0;font-size:12px;line-height:1.5}", it = class extends F {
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
		return D`<div class="swatches" role="group" aria-label="Common colors and Christmas pattern">
      ${L.map((e) => D`<button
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
customElements.get("hf-color-swatches") || customElements.define("hf-color-swatches", it);
// node_modules/lit-html/directives/repeat.js
var at = (e, t, n) => {
	let r = /* @__PURE__ */ new Map();
	for (let i = t; i <= n; i++) r.set(e[i], i);
	return r;
}, ot = He(class extends Ue {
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
		let i = Xe(e), { values: a, keys: o } = this.dt(t, n, r);
		if (!Array.isArray(i)) return this.ut = o, a;
		let s = this.ut ??= [], c = [], l, u, d = 0, f = i.length - 1, p = 0, m = a.length - 1;
		for (; d <= f && p <= m;) if (i[d] === null) d++;
		else if (i[f] === null) f--;
		else if (s[d] === o[p]) c[p] = Z(i[d], a[p]), d++, p++;
		else if (s[f] === o[m]) c[m] = Z(i[f], a[m]), f--, m--;
		else if (s[d] === o[m]) c[m] = Z(i[d], a[m]), X(e, c[m + 1], i[d]), d++, m--;
		else if (s[f] === o[p]) c[p] = Z(i[f], a[p]), X(e, i[d], i[f]), f--, p++;
		else if (l === void 0 && (l = at(o, p, m), u = at(s, d, f)), l.has(s[d])) {
			if (l.has(s[f])) {
				let t = u.get(o[p]), n = t === void 0 ? null : i[t];
				if (n === null) {
					let t = X(e, i[d]);
					Z(t, a[p]), c[p] = t;
				} else c[p] = Z(n, a[p]), X(e, i[d], n), i[t] = null;
				p++;
			} else Ze(i[f]), f--;
		} else Ze(i[d]), d++;
		for (; p <= m;) {
			let t = X(e, c[m + 1]);
			Z(t, a[p]), c[p++] = t;
		}
		for (; d <= f;) {
			let e = i[d++];
			e !== null && Ze(e);
		}
		return this.ut = o, Ye(e, c), O;
	}
}), st = class extends F {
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
	static styles = o`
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
		let e = K[this.scene - 1];
		return D`<canvas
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
		let t = this.renderRoot.querySelector("canvas"), n = t?.getContext("2d"), r = K[this.scene - 1];
		if (!t || !n || !r) return;
		n.clearRect(0, 0, t.width, t.height);
		let i = Re(r, e, this.speed), a = i.map((e, t) => ({
			x: 18 + (t < 16 ? t : 31 - t) * 15.2,
			y: t < 16 ? 33 : 87
		}));
		n.strokeStyle = "#53606a", n.lineWidth = 1.5, n.beginPath(), a.forEach((e, t) => t ? n.lineTo(e.x, e.y) : n.moveTo(e.x, e.y)), n.stroke(), i.forEach(([e, t, r, i], o) => {
			let s = a[o];
			n.fillStyle = "#34424d", n.beginPath(), n.arc(s.x, s.y, 3.4, 0, Math.PI * 2), n.fill(), n.shadowColor = `rgba(${e},${t},${r},${i})`, n.shadowBlur = i > .3 ? 9 : 0, n.fillStyle = `rgba(${e},${t},${r},${i})`, n.beginPath(), n.arc(s.x, s.y, 3.4, 0, Math.PI * 2), n.fill(), n.shadowBlur = 0;
		});
	}
};
customElements.define("hf-scene-thumbnail", st);
// frontend/src/components/scene-browser.ts
var ct = class extends F {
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
	static styles = o`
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
		return this.supported.length ? D`<div class="grid" role="group" aria-label="App scene thumbnails">
        ${ot(this.supported.slice(e, e + 12), (e) => e, (e) => D`<button
              class="tile"
              type="button"
              aria-label=${`${Ie(e)}: ${K[e - 1].label}`}
              title=${`${Ie(e)}: ${K[e - 1].label}`}
              aria-pressed=${String(e === this.selected)}
              ?disabled=${this.disabled}
              @click=${() => this.dispatchEvent(new CustomEvent("light-action", {
			detail: {
				service: "turn_on",
				data: { effect: Ie(e) }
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
      </div>` : D`<p class="empty">App scenes are not available on this integration version.</p>`;
	}
};
customElements.define("hf-scene-browser", ct);
// frontend/src/components/hello-fairy-controls.ts
var $ = (e, t = "") => D`<svg class=${t} viewBox="0 0 24 24" aria-hidden="true">
    <path d=${e}></path>
  </svg>`, lt = class extends F {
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
		canSave: { type: Boolean }
	};
	static styles = a(rt);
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
		let t = L.find((t) => t.id === e.detail.id);
		t && this._intent(Ne(t));
	}
	render() {
		let e = this.model || Be(), t = e.exists ? e.blocked ? "Unavailable" : this.pending ? "Sending command…" : this.error || e.state === "unknown" ? "State unknown" : `${e.isOn ? e.scenePaused ? "Paused" : "On" : "Off"} · ${e.name}` : "Entity not found", n = this.tab || "colors";
		return D` <div class="heading">
        ${$(et, "bulb")}
        <div class="identity">
          <h2>${this.name || "Hello Fairy"}</h2>
          <div class="status" role="status" aria-live="polite">${t}</div>
          ${e.exists && !e.blocked ? D`<div class="selection-description">${e.description}</div>` : k}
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
          ${$(nt)}
        </button>
      </div>
      <div class="tabs" role="tablist" aria-label="Light controls">
        ${[
			"colors",
			"scenes",
			"saved"
		].map((e, t) => D`<button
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
        ${n === "scenes" || n === "saved" && e.sceneId ? D`<div>
                <div class="brightness-header">
                  <label for="scene-speed">Speed</label
                  ><output for="scene-speed">${this._draftSpeed ?? e.sceneSpeed ?? 54}%</output>
                </div>
                <input
                  id="scene-speed"
                  type="range"
                  min="1"
                  max="100"
                  step="1"
                  .value=${Q(String(this._draftSpeed ?? e.sceneSpeed ?? 54))}
                  ?disabled=${e.blocked || !e.sceneId || this.pending}
                  @input=${(e) => this._draftSpeed = Number(e.target.value)}
                  @change=${(e) => {
			this._draftSpeed = void 0, this._intent({
				domain: "hello_fairy",
				service: "set_scene_speed",
				data: { speed: Number(e.target.value) }
			});
		}}
                  @blur=${() => this._draftSpeed = void 0}
                />
              </div>` : k}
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
          >${$(tt)}<span>Custom color</span>
          <input
            id="custom-color"
            type="color"
            .value=${Q(e.hex)}
            aria-label="Choose a custom light color"
            ?disabled=${e.blocked}
            @change=${(e) => this._intent(Ae(e.target.value))}
        /></label>
      </section>
      <section
        id="panel-scenes"
        role="tabpanel"
        aria-labelledby="tab-scenes"
        ?hidden=${n !== "scenes"}
      >
        ${n === "scenes" ? D`<hf-scene-browser
                  .entityKey=${this.entityKey}
                  .selected=${e.error || e.state === "unknown" ? null : e.sceneId}
                  .speed=${e.sceneSpeed ?? 54}
                  .supported=${e.supportedScenes || []}
                  .disabled=${e.blocked}
                ></hf-scene-browser>
                <p class="scene-note">Approximate previews · Tap a thumbnail to play</p>` : k}
      </section>
      <div class="panel-actions">
        ${e.sceneId ? D`<button class="scene-pause" type="button" ?disabled=${e.blocked || !e.isOn || this.pending || !!this.error || e.state === "unknown"} @click=${() => this._intent({
			domain: "hello_fairy",
			service: "pause_scene",
			data: { paused: !e.scenePaused }
		})}>${e.scenePaused ? "Resume scene" : "Pause scene"}</button>` : k}
        ${this.supportsPresets ? D`<button class="save-current" type="button" ?disabled=${!this.canSave} @click=${() => this.dispatchEvent(new CustomEvent("save-current", {
			bubbles: !0,
			composed: !0
		}))}>＋ Save current</button>` : k}
      </div>
      <div
        id="panel-saved"
        role=${n === "saved" ? "tabpanel" : k}
        aria-labelledby=${n === "saved" ? "tab-saved" : k}
      >
        <slot name="saved-presets"></slot>
      </div>
      <div class="footer" ?hidden=${!this.footer}>
        ${$($e)}<span>${this.footer}</span>
      </div>
      ${e.lastCommand ? D`<details class="command-diagnostics">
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
            </details>` : k}
      <div class="error" role="status" aria-live="polite" ?hidden=${!this.error}>
        ${$(Qe)}<span>${this.error ? `Command failed: ${this.error}` : ""}</span>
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
customElements.get("hf-light-controls") || customElements.define("hf-light-controls", lt);
// frontend/src/components/saved-presets.ts
var ut = class extends F {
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
		libraryVisible: { type: Boolean }
	};
	_editing = null;
	_sequence = 0;
	_returnFocus = null;
	constructor() {
		super(), this.presets = [], this._mode = null, this._name = "", this._includeBrightness = !0, this._busy = !1, this._error = "", this._message = "", this.compact = !1, this.libraryVisible = !0;
	}
	openSave() {
		this.canSave && !this._busy && !this.blocked && this._open("save");
	}
	static styles = o`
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
		return D`<dialog
      @cancel=${(e) => {
			e.preventDefault(), this._close();
		}}
      aria-labelledby="preset-title"
    >
      <h3 id="preset-title">
        ${e === "save" ? "Save preset" : e === "rename" ? "Rename preset" : e === "delete" ? "Delete preset?" : e === "replace" ? "Replace preset settings?" : t?.name}
      </h3>
      ${n ? D`<form @submit=${this._submit}>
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
              ${e === "save" ? this._brightnessCheck() : k}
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
            </form>` : e === "manage" ? D`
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
              ` : D`<p>${t?.name}</p>
                <p>
                  ${e === "delete" ? "The lights will keep their current settings. Actions using this preset ID will need updating." : "The name and ID stay the same. Automations using this preset will use the new settings."}
                </p>
                ${e === "replace" ? this._brightnessCheck() : k}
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
      ${r ? k : D`<p class="error" role="alert">This preset was deleted in another client.</p>`}
    </dialog>`;
	}
	_brightnessCheck() {
		return D`<label class="check"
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
		return D`<div ?hidden=${!this.libraryVisible}>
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
        ${this.presets.length ? D`<div class=${this.compact ? "compact-grid" : "list"}>
                ${this.presets.map((e) => D`<div
                      class=${`row ${this.compact ? "compact" : ""} ${e.id === this.activeId ? "selected" : ""}`}
                    >
                      <button
                        class="apply"
                        aria-label=${`Apply ${e.name}`}
                        title=${`${e.name} · ${q(e.effect) ? e.effect + " · Speed " + e.scene_speed + "%" : e.effect} · ${e.brightness == null ? "Keeps brightness" : Math.round(e.brightness / 255 * 100) + "%"}`}
                        aria-pressed=${String(e.id === this.activeId)}
                        ?disabled=${this.blocked || this._busy}
                        @click=${() => void this._run({
			service: "apply_preset",
			data: { preset_id: e.id }
		}, "Preset applied")}
                      >
                        ${q(e.effect) ? D`<hf-scene-thumbnail
                                .scene=${q(e.effect)}
                                .speed=${e.scene_speed ?? 54}
                              ></hf-scene-thumbnail>` : D`<span
                                class="preview"
                                style=${`--preview:${e.effect === "Solid" ? I(e.hs_color || [0, 0]) : "repeating-linear-gradient(120deg,#df2638 0 8px,#fafafa 8px 16px)"}`}
                              ></span>`}
                        ${this.compact ? k : D`<span
                                ><span class="name">${e.name}</span
                                ><span class="meta"
                                  >${q(e.effect) ? e.effect + " · Speed " + e.scene_speed + "%" : e.effect === "Solid" ? "Color" : "Pattern"}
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
              </div>` : D`<p class="empty">Save a color or pattern to use it again.</p>`}
      </div>
      <p class="message" role="status" aria-live="polite">${this._message}</p>
      ${this._error && !this._mode ? D`<p class="error" role="alert">${this._error}</p>` : k}
      ${this._mode ? this._dialog() : k}`;
	}
};
customElements.get("hf-saved-presets") || customElements.define("hf-saved-presets", ut);
// frontend/src/ha/hello-fairy-card.ts
var dt = "0.4.0", ft = class extends F {
	static properties = {
		hass: { attribute: !1 },
		_config: { state: !0 },
		_pending: { state: !0 },
		_clientError: { state: !0 },
		_failedAction: { state: !0 },
		_tab: { state: !0 }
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
		this._config?.entity !== e.entity && (this._sequence++, this._pending = !1, this._clientError = null, this._failedAction = null, this._tab = "colors"), this._config = { ...e };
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
		if (!this.hass || !this._config) return k;
		let e = this.hass.states[this._config.entity], t = Be(e), n = Ve(e?.attributes.saved_presets), r = n.find((t) => t.id === e?.attributes.active_preset_id);
		r && (t.name = r.name);
		let i = this._config.theme_entity ? this.hass.states[this._config.theme_entity]?.state : void 0, a = this._config.schedule_entity ? this.hass.states[this._config.schedule_entity] : void 0, o = [];
		i && !["unknown", "unavailable"].includes(i) && o.push(`${i} theme`), a && o.push(a.state === "on" ? this._config.schedule_label || "Schedule enabled" : a.state === "off" ? "Schedule paused" : "Schedule unavailable");
		let s = e?.attributes.friendly_name, c = !t.blocked && t.state !== "unknown" && !t.error && !this._pending && t.lastCommand?.result !== "pending";
		return D`<ha-card
      ><hf-light-controls
        .name=${this._config.name || (typeof s == "string" ? s : "Hello Fairy")}
        .model=${t}
        .tab=${this._tab || "colors"}
        .entityKey=${this._config.entity}
        .supportsPresets=${Array.isArray(e?.attributes.saved_presets)}
        .canSave=${c}
        @tab-selected=${(e) => this._tab = e.detail}
        @save-current=${() => this.renderRoot.querySelector("hf-saved-presets")?.openSave()}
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
        >${Array.isArray(e?.attributes.saved_presets) ? D`<hf-saved-presets
                slot="saved-presets"
                .entityKey=${this._config.entity}
                .compact=${!0}
                .libraryVisible=${this._tab === "saved"}
                .presets=${n}
                .activeId=${t.error || t.state === "unknown" ? null : r?.id}
                .blocked=${t.blocked}
                .canSave=${c}
                .execute=${(e) => this.hass.callService("hello_fairy", e.service, {
			entity_id: this._config.entity,
			...e.data
		}).then(() => void 0)}
              ></hf-saved-presets>` : k}</hf-light-controls
      ></ha-card
    >`;
	}
	async _send(e) {
		if (!this.hass || !this._config || Be(this.hass.states[this._config.entity]).blocked) return;
		let t = ++this._sequence;
		this._pending = !0, this._clientError = null, this._failedAction = null;
		try {
			await this.hass.callService(e.domain || "light", e.service, {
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
customElements.get("hello-fairy-card") || customElements.define("hello-fairy-card", ft), window.customCards = window.customCards || [], window.customCards.some((e) => e.type === "hello-fairy-card") || window.customCards.push({
	type: "hello-fairy-card",
	name: "Hello Fairy",
	description: "Color swatches, patterns and custom color controls"
});
export { dt as CARD_VERSION, ft as HelloFairyCard };
